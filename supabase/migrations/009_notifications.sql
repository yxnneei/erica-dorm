-- 인앱 알림 테이블
CREATE TABLE public.notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'notice',           -- 공지사항 등록
    'points',           -- 상벌점 부여
    'match_request',    -- 룸메이트 매칭 요청 수신
    'match_response',   -- 룸메이트 매칭 수락/거절
    'complaint_update', -- 민원 상태 변경 / 답변 등록
    'delivery_closing'  -- 공동배달 마감 임박
  )),
  message TEXT NOT NULL,
  link TEXT,            -- 알림 클릭 시 이동할 페이지 경로
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 본인 알림만 조회 가능
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 시스템(서버)이 알림 생성 (SECURITY DEFINER 함수 통해 처리)
-- 본인 알림 읽음 처리 가능
CREATE POLICY "Users can mark own notifications as read"
  ON public.notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- admin/서버가 알림 생성 (서버 사이드 또는 트리거에서 INSERT)
CREATE POLICY "Service role can insert notifications"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (true);
