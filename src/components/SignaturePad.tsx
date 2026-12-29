import { Eraser } from "lucide-react";
import { useRef, type PointerEvent } from "react";
import { Button } from "@/components/kit";

/** The customer signs with a finger, pen or mouse. Gives a PNG after each stroke, or null when empty. */
export function SignaturePad({ onChange }: { onChange: (image: Blob | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const point = (event: PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    const scale = canvas.current!.width / box.width;
    return [(event.clientX - box.left) * scale, (event.clientY - box.top) * scale] as const;
  };
  const pen = () => canvas.current!.getContext("2d")!;
  const start = (event: PointerEvent) => {
    canvas.current!.setPointerCapture(event.pointerId);
    drawing.current = true;
    const context = pen();
    context.lineWidth = 4;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(...point(event));
  };
  const move = (event: PointerEvent) => {
    if (!drawing.current) return;
    pen().lineTo(...point(event));
    pen().stroke();
  };
  const stop = () => {
    if (!drawing.current) return;
    drawing.current = false;
    canvas.current!.toBlob(onChange, "image/png");
  };
  const clear = () => {
    pen().clearRect(0, 0, canvas.current!.width, canvas.current!.height);
    onChange(null);
  };
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Customer's signature (optional)</p>
        <Button variant="ghost" size="sm" onClick={clear}>
          <Eraser /> Clear
        </Button>
      </div>
      <canvas
        ref={canvas}
        width={800}
        height={240}
        aria-label="Sign here"
        // Always white: the picture must be readable in both themes and on paper.
        className="h-28 w-full touch-none rounded-lg border bg-white"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
    </div>
  );
}
