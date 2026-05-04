import * as fabric from "fabric";

import { useEffect, useRef } from "react";

import { JSON_KEYS } from "../types";

interface UseLoadStateProps {
  autoZoom: () => void;
  canvas: fabric.Canvas | null;
  initialState: React.MutableRefObject<string | undefined>;
  canvasHistory: React.MutableRefObject<string[]>;
  setHistoryIndex: React.Dispatch<React.SetStateAction<number>>;
};

export const useLoadState = ({
  canvas,
  autoZoom,
  initialState,
  canvasHistory,
  setHistoryIndex,
}: UseLoadStateProps) => {
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && initialState?.current && canvas) {
      initialized.current = true;
      const data = JSON.parse(initialState.current);

      canvas.loadFromJSON(data).then(() => {
        // Find the newly loaded workspace/clip object
        const workspace = canvas
          .getObjects()
          .find((object: any) => object.name === "clip") ||
          canvas
          .getObjects()
          .find((object: any) => object.type === "rect" && (object.width > 200 || object.height > 200));

        if (workspace) {
          canvas.clipPath = workspace;
        }

        const currentState = JSON.stringify(
          canvas.toObject(JSON_KEYS),
        );

        canvasHistory.current = [currentState];
        setHistoryIndex(0);
        autoZoom();
      });
    }
  }, 
  [
    canvas,
    autoZoom,
    initialState,
    canvasHistory,
    setHistoryIndex,
  ]);
};
