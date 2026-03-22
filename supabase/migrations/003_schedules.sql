-- 기숙사 일정 테이블
CREATE TABLE public.schedules (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  deadline TIMESTAMPTZ,              -- 참여/미참여 마감 시간
  has_points BOOLEAN DEFAULT FALSE,  -- 상벌점 연동 여부
  attend_points INT DEFAULT 0,       -- 참여 시 상점
  absent_points INT DEFAULT 0,       -- 미참여 시 벌점
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 일정 참여/미참여 기록 테이블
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
