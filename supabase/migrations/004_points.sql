-- 상벌점 내역 테이블
CREATE TABLE public.points_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  points INT NOT NULL,               -- 양수: 상점, 음수: 벌점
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

-- 일정 참여/미참여 시 상벌점 원자적 처리 RPC 함수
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
