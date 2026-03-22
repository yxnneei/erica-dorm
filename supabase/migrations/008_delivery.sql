-- 공동배달 글 테이블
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

-- 공동배달 참여자 테이블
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

-- 공동배달: 모든 인증 사용자 조회 가능
CREATE POLICY "Authenticated can read group orders"
  ON public.group_orders FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can create group orders"
  ON public.group_orders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- 작성자만 수정/삭제 가능 (또는 상태 변경)
CREATE POLICY "Author can update group order"
  ON public.group_orders FOR UPDATE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Author can delete group order"
  ON public.group_orders FOR DELETE TO authenticated
  USING (auth.uid() = author_id);

-- 참여자: 모든 인증 사용자 조회 가능
CREATE POLICY "Authenticated can read participants"
  ON public.group_order_participants FOR SELECT TO authenticated USING (true);

-- 본인만 참여 신청/취소 가능
CREATE POLICY "Users can join group order"
  ON public.group_order_participants FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave group order"
  ON public.group_order_participants FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own participation"
  ON public.group_order_participants FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
