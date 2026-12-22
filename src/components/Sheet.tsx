import { IonButton, IonModal } from "@ionic/react";
import type { ReactNode } from "react";

type SheetProps = {
  title: string;
  open: boolean;
  close: () => void;
  children: ReactNode;
  confirm?: () => void;
  action?: string;
  disabled?: boolean;
};

export function Sheet({
  title,
  open,
  close,
  children,
  confirm,
  action = "Confirm",
  disabled,
}: SheetProps) {
  return (
    <IonModal
      className="sheet"
      aria-label={title}
      isOpen={open}
      onDidDismiss={close}
    >
      <div className="sheet-body">
        <div className="sheet-heading">
          <h2>{title}</h2>
          <IonButton fill="clear" onClick={close}>
            {confirm ? "Cancel" : "Close"}
          </IonButton>
        </div>
        {children}
        {confirm && (
          <div className="sheet-actions">
            <IonButton
              className="action"
              expand="block"
              disabled={disabled}
              onClick={confirm}
            >
              {action}
            </IonButton>
          </div>
        )}
      </div>
    </IonModal>
  );
}
