export interface LabProps {
  done: boolean;
  onDone: () => void;
  onNext: () => void;
  nextName: string;
}
