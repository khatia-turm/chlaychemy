type CancelConfirmationProps = {
  disabled: boolean;
  onKeep: () => void;
  onConfirm: () => void;
};

export default function CancelConfirmation({
  disabled,
  onKeep,
  onConfirm,
}: CancelConfirmationProps) {
  return (
    <>
      <p>Cancel this order and return the pieces to stock?</p>
      <button className="underlink" onClick={onKeep}>
        Keep order
      </button>
      <button className="underlink" disabled={disabled} onClick={onConfirm}>
        Yes, cancel order
      </button>
    </>
  );
}
