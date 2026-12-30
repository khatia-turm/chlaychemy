import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

type DialogProps = {
  children: ReactNode;
  onClose: () => void;
  variant?: "drawer" | "detail";
  focusInput?: boolean;
  locked?: boolean;
};

export default function Dialog({
  children,
  onClose,
  variant = "drawer",
  focusInput = false,
  locked = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.scrollTop = 0;
    const target = dialog.querySelector<HTMLElement>(
      focusInput ? "input" : ".dismiss",
    );
    target?.focus({ preventScroll: true });
  }, [focusInput]);

  return (
    <dialog
      className={variant}
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        if (locked) {
          event.preventDefault();
        } else {
          onClose();
        }
      }}
      onClick={(event) => {
        if (!locked && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="sheet">
        <button
          className="dismiss"
          disabled={locked}
          onClick={onClose}
          aria-label="Close"
        >
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
