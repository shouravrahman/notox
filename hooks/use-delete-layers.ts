import { useCallback } from "react";

export const useDeleteLayers = (
  selection: string[],
  setLayers: (fn: (prev: any) => any) => void,
  setLayerIds: (fn: (prev: any) => any) => void,
  saveToHistory: (layers: Record<string, any>, layerIds: string[]) => void,
) => {
  return useCallback(() => {
    setLayerIds((prev: string[]) => {
      const nextIds = prev.filter((id) => !selection.includes(id));
      
      setLayers((prevLayers) => {
        const nextLayers = { ...prevLayers };
        for (const id of selection) {
          delete nextLayers[id];
        }
        
        saveToHistory(nextLayers, nextIds);
        return nextLayers;
      });
      
      return nextIds;
    });
  }, [selection, setLayers, setLayerIds, saveToHistory]);
};
