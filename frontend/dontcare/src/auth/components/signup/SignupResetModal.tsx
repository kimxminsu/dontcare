import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { MODAL_ERROR_MESSAGES, type ModalErrorType } from '@/auth/constants/auth.messages';

interface SignupResetModalProps {
  open: boolean;
  errorType?: ModalErrorType;
  onReset: () => void;
}

export const SignupResetModal = ({
  open,
  errorType = 'otp-verify-failed',
  onReset,
}: SignupResetModalProps) => {
  // 에러 타입에 따른 메시지 가져오기
  const { title, message, buttonText } = MODAL_ERROR_MESSAGES[errorType];

  return (
    <Dialog open={open} modal>
      <DialogContent
        className="sm:max-w-md [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-center">{title}</DialogTitle>
          <DialogDescription className="whitespace-pre-line text-center">
            {message}
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center pt-4">
          <Button onClick={onReset} className="w-full max-w-xs">
            {buttonText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
