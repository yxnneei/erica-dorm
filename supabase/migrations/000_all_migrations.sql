-- ============================================================
-- ERICA DORM — 전체 마이그레이션 (001 ~ 010)
-- Supabase SQL Editor에 전체 내용을 붙여넣고 실행하세요.
-- ============================================================


-- ============================================================
-- 001. 사용자 프로필
-- ============================================================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  student_id TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'council')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);


-- ============================================================
-- 002. 공지사항
-- ============================================================

CREATE TABLE public.notices (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('general', 'pinned', 'urgent')),
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read notices"
  ON public.notices FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can insert notices"
  ON public.notices FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Admin can update notices"
  ON public.notices FOR UPDATE TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Admin can delete notices"
  ON public.notices FOR DELETE TO authenticated
  USING (get_my_role() = 'admin');


-- ============================================================
-- 003. 기숙사 일정 + 참여/미참여
-- ============================================================

CREATE TABLE public.schedules (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  deadline TIMESTAMPTZ,
  has_points BOOLEAN DEFAULT FALSE,
  attend_points INT DEFAULT 0,
  absent_points INT DEFAULT 0,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.schedule_attendance (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  schedule_id BIGINT NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  status TEXT NOT NULL CHECK (status IN ('attend', 'absent')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(schedule_id, user_id)
);

ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read schedules"
  ON public.schedules FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin or council can insert schedules"
  ON public.schedules FOR INSERT TO authenticated
  WITH CHECK (get_my_role() IN ('admin', 'council'));

CREATE POLICY "Admin or council can update schedules"
  ON public.schedules FOR UPDATE TO authenticated
  USING (get_my_role() IN ('admin', 'council'));

CREATE POLICY "Admin or council can delete schedules"
  ON public.schedules FOR DELETE TO authenticated
  USING (get_my_role() IN ('admin', 'council'));

CREATE POLICY "Authenticated can read attendance"
  ON public.schedule_attendance FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can manage own attendance"
  ON public.schedule_attendance FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own attendance"
  ON public.schedule_attendance FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);


-- ============================================================
-- 004. 상벌점 + toggle_attendance RPC
-- ============================================================

CREATE TABLE public.points_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  points INT NOT NULL,
  reason TEXT NOT NULL,
  granted_by UUID REFERENCES public.profiles(id),
  schedule_id BIGINT REFERENCES public.schedules(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.points_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own points"
  ON public.points_log FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admin or council can view all points"
  ON public.points_log FOR SELECT TO authenticated
  USING (get_my_role() IN ('admin', 'council'));

CREATE POLICY "Admin or council can insert points"
  ON public.points_log FOR INSERT TO authenticated
  WITH CHECK (get_my_role() IN ('admin', 'council'));

CREATE OR REPLACE FUNCTION toggle_attendance(
  p_schedule_id BIGINT,
  p_status TEXT
) RETURNS VOID AS $$
DECLARE
  v_schedule public.schedules%ROWTYPE;
  v_points INT;
BEGIN
  SELECT * INTO v_schedule FROM public.schedules WHERE id = p_schedule_id;

  IF v_schedule.deadline IS NOT NULL AND NOW() > v_schedule.deadline THEN
    RAISE EXCEPTION '마감 시간이 지났습니다.';
  END IF;

  INSERT INTO public.schedule_attendance (schedule_id, user_id, status)
  VALUES (p_schedule_id, auth.uid(), p_status)
  ON CONFLICT (schedule_id, user_id) DO UPDATE SET status = p_status;

  IF v_schedule.has_points THEN
    v_points := CASE WHEN p_status = 'attend' THEN v_schedule.attend_points
                     ELSE -v_schedule.absent_points END;

    INSERT INTO public.points_log (user_id, points, reason, schedule_id)
    VALUES (auth.uid(), v_points,
            CASE WHEN p_status = 'attend' THEN '일정 참여: ' ELSE '일정 미참여: ' END || v_schedule.title,
            p_schedule_id)
    ON CONFLICT DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================
-- 005. 룸메이트 매칭
-- ============================================================

CREATE TABLE public.roommate_profiles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id),
  department TEXT,
  wake_time TEXT CHECK (wake_time IN ('before_7', '7_to_9', 'after_9')),
  sleep_time TEXT CHECK (sleep_time IN ('before_22', '22_to_24', 'after_24')),
  sleep_habits TEXT[],
  shower_time TEXT CHECK (shower_time IN ('morning', 'evening', 'both')),
  mbti TEXT,
  cleaning_freq TEXT CHECK (cleaning_freq IN ('daily', 'twice_weekly', 'weekly', 'sometimes')),
  noise_sensitivity TEXT CHECK (noise_sensitivity IN ('very', 'normal', 'not')),
  smoking BOOLEAN DEFAULT FALSE,
  bio TEXT,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.roommate_matches (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  requester_id UUID NOT NULL REFERENCES public.profiles(id),
  receiver_id UUID NOT NULL REFERENCES public.profiles(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(requester_id, receiver_id)
);

CREATE TABLE public.roommate_rooms (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user1_id UUID NOT NULL REFERENCES public.profiles(id),
  user2_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.room_rules (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id BIGINT NOT NULL REFERENCES public.roommate_rooms(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.roommate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roommate_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roommate_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visible profiles are readable"
  ON public.roommate_profiles FOR SELECT TO authenticated
  USING (is_visible = TRUE OR user_id = auth.uid());

CREATE POLICY "Users manage own roommate profile"
  ON public.roommate_profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own roommate profile"
  ON public.roommate_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users see own matches"
  ON public.roommate_matches FOR SELECT TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can request match"
  ON public.roommate_matches FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Receiver can update match status"
  ON public.roommate_matches FOR UPDATE TO authenticated
  USING (auth.uid() = receiver_id);

CREATE POLICY "Room members can read"
  ON public.roommate_rooms FOR SELECT TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Room members can manage rules"
  ON public.room_rules FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.roommate_rooms
      WHERE id = room_id AND (user1_id = auth.uid() OR user2_id = auth.uid())
    )
  );


-- ============================================================
-- 006. 채팅
-- ============================================================

CREATE TABLE public.chat_rooms (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  match_id BIGINT REFERENCES public.roommate_matches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_id BIGINT NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Match participants can read chat rooms"
  ON public.chat_rooms FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.roommate_matches
      WHERE id = match_id
        AND (requester_id = auth.uid() OR receiver_id = auth.uid())
    )
  );

CREATE POLICY "Match participants can create chat rooms"
  ON public.chat_rooms FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.roommate_matches
      WHERE id = match_id
        AND (requester_id = auth.uid() OR receiver_id = auth.uid())
    )
  );

CREATE POLICY "Chat room participants can read messages"
  ON public.messages FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_rooms cr
      JOIN public.roommate_matches m ON m.id = cr.match_id
      WHERE cr.id = room_id
        AND (m.requester_id = auth.uid() OR m.receiver_id = auth.uid())
    )
  );

CREATE POLICY "Chat room participants can send messages"
  ON public.messages FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.chat_rooms cr
      JOIN public.roommate_matches m ON m.id = cr.match_id
      WHERE cr.id = room_id
        AND (m.requester_id = auth.uid() OR m.receiver_id = auth.uid())
    )
  );

CREATE POLICY "Recipients can mark messages as read"
  ON public.messages FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_rooms cr
      JOIN public.roommate_matches m ON m.id = cr.match_id
      WHERE cr.id = room_id
        AND (m.requester_id = auth.uid() OR m.receiver_id = auth.uid())
    )
  );


-- ============================================================
-- 007. 민원
-- ============================================================

CREATE TABLE public.complaints (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  category TEXT NOT NULL CHECK (category IN ('facility', 'noise', 'hygiene', 'security', 'other')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'reviewing', 'resolved', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.complaint_responses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  complaint_id BIGINT NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  responder_id UUID NOT NULL REFERENCES public.profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Authenticated can submit complaints"
  ON public.complaints FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin can update complaint status"
  ON public.complaints FOR UPDATE TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Users can view responses to own complaints"
  ON public.complaint_responses FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.complaints
      WHERE id = complaint_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can view all responses"
  ON public.complaint_responses FOR SELECT TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Admin can insert responses"
  ON public.complaint_responses FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = 'admin');


-- ============================================================
-- 008. 공동배달
-- ============================================================

CREATE TABLE public.group_orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  restaurant TEXT NOT NULL,
  order_app TEXT NOT NULL,
  delivery_fee INT NOT NULL,
  max_participants INT NOT NULL,
  meeting_place TEXT NOT NULL,
  order_deadline TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.group_order_participants (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES public.group_orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  menu_item TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(order_id, user_id)
);

ALTER TABLE public.group_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_order_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read group orders"
  ON public.group_orders FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can create group orders"
  ON public.group_orders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Author can update group order"
  ON public.group_orders FOR UPDATE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Author can delete group order"
  ON public.group_orders FOR DELETE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Authenticated can read participants"
  ON public.group_order_participants FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join group order"
  ON public.group_order_participants FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave group order"
  ON public.group_order_participants FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own participation"
  ON public.group_order_participants FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);


-- ============================================================
-- 009. 인앱 알림
-- ============================================================

CREATE TABLE public.notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'notice',
    'points',
    'match_request',
    'match_response',
    'complaint_update',
    'delivery_closing'
  )),
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can mark own notifications as read"
  ON public.notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert notifications"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (true);


-- ============================================================
-- 010. 커뮤니티 게시판
-- ============================================================

CREATE TABLE public.community_posts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  category TEXT NOT NULL CHECK (category IN ('share', 'info', 'lost', 'study', 'free')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  like_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.post_comments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.post_likes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read posts"
  ON public.community_posts FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can create posts"
  ON public.community_posts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Author can update own post"
  ON public.community_posts FOR UPDATE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Author or admin can delete post"
  ON public.community_posts FOR DELETE TO authenticated
  USING (auth.uid() = author_id OR get_my_role() = 'admin');

CREATE POLICY "Authenticated can read comments"
  ON public.post_comments FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can create comments"
  ON public.post_comments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Author can update own comment"
  ON public.post_comments FOR UPDATE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Author or admin can delete comment"
  ON public.post_comments FOR DELETE TO authenticated
  USING (auth.uid() = author_id OR get_my_role() = 'admin');

CREATE POLICY "Authenticated can read likes"
  ON public.post_likes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can like posts"
  ON public.post_likes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike posts"
  ON public.post_likes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
