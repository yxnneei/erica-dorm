-- 룸메이트 프로필 테이블
CREATE TABLE public.roommate_profiles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id),
  department TEXT,
  wake_time TEXT CHECK (wake_time IN ('before_7', '7_to_9', 'after_9')),
  sleep_time TEXT CHECK (sleep_time IN ('before_22', '22_to_24', 'after_24')),
  sleep_habits TEXT[],               -- 배열: ['코골이', '이갈이', ...]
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

-- 룸메이트 매칭 요청 테이블
CREATE TABLE public.roommate_matches (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  requester_id UUID NOT NULL REFERENCES public.profiles(id),
  receiver_id UUID NOT NULL REFERENCES public.profiles(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(requester_id, receiver_id)
);

-- 매칭 완료된 룸메이트 방 테이블
CREATE TABLE public.roommate_rooms (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user1_id UUID NOT NULL REFERENCES public.profiles(id),
  user2_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 룸메이트 규칙 테이블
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

-- 룸메이트 프로필: 공개 설정한 것만 모두 볼 수 있음 (본인은 항상 볼 수 있음)
CREATE POLICY "Visible profiles are readable"
  ON public.roommate_profiles FOR SELECT TO authenticated
  USING (is_visible = TRUE OR user_id = auth.uid());

CREATE POLICY "Users manage own roommate profile"
  ON public.roommate_profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own roommate profile"
  ON public.roommate_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- 매칭: 본인이 보낸/받은 것만 조회
CREATE POLICY "Users see own matches"
  ON public.roommate_matches FOR SELECT TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can request match"
  ON public.roommate_matches FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Receiver can update match status"
  ON public.roommate_matches FOR UPDATE TO authenticated
  USING (auth.uid() = receiver_id);

-- 룸메이트 방: 참여자만 조회
CREATE POLICY "Room members can read"
  ON public.roommate_rooms FOR SELECT TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- 규칙: 같은 방 사람만 관리
CREATE POLICY "Room members can manage rules"
  ON public.room_rules FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.roommate_rooms
      WHERE id = room_id AND (user1_id = auth.uid() OR user2_id = auth.uid())
    )
  );
