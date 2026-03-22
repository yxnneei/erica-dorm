import { closeOrderAction } from "./actions";

export default function CloseOrderForm({ orderId }: { orderId: number }) {
  return (
    <form
      action={async () => {
        "use server";
        await closeOrderAction(orderId);
      }}
    >
      <button
        type="submit"
        className="w-full rounded-xl border border-gray-300 py-3 text-sm font-medium text-gray-600"
      >
        모집 종료하기
      </button>
    </form>
  );
}
