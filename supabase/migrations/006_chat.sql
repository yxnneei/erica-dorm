-- 채팅방 테이블
CREATE TABLE public.chat_rooms (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  match_id BIGINT REFERENCES public.roommate_matches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 채팅 메시지 테이블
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

-- 채팅방: 매칭 요청자 또는 수신자만 접근 가능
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

-- 메시지: 채팅방 참여자만 조회/전송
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
