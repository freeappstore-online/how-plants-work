export interface LabProps {
  done: boolean;
  onDone: () => void;
  onNext: () => void;
  onLeave: () => void;
  nextName: string;
}
