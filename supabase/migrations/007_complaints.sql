-- 민원 테이블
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

-- 민원 답변 테이블
CREATE TABLE public.complaint_responses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  complaint_id BIGINT NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  responder_id UUID NOT NULL REFERENCES public.profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_responses ENABLE ROW LEVEL SECURITY;

-- 민원: 본인 민원 조회 / admin은 전체 조회
CREATE POLICY "Users can view own complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (get_my_role() = 'admin');

-- 민원: 모든 인증 사용자 접수 가능
CREATE POLICY "Authenticated can submit complaints"
  ON public.complaints FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 민원 상태 변경: admin만 가능
CREATE POLICY "Admin can update complaint status"
  ON public.complaints FOR UPDATE TO authenticated
  USING (get_my_role() = 'admin');

-- 민원 답변: 본인 민원의 답변 조회 가능, admin은 전체 조회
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

-- 민원 답변 작성: admin만 가능
CREATE POLICY "Admin can insert responses"
  ON public.complaint_responses FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = 'admin');
