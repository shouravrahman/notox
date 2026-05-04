import { Camera, LayerType, Layer } from "@/types/canvas";
import { colorToCss } from "@/lib/utils";

interface MinimapProps {
  camera: Camera;
  setCamera: (c: Camera | ((c: Camera) => Camera)) => void;
  layers: Record<string, Layer>;
  layerIds: string[];
}

export const Minimap = ({ camera, setCamera, layers, layerIds }: MinimapProps) => {
  if (!layers || !layerIds) return null;

  const minimapScale = 0.05;
  const mmWidth = 200;
  const mmHeight = 150;

  const isClient = typeof window !== "undefined";

  return (
    <div className="absolute bottom-[80px] right-6 bg-background/70 backdrop-blur-xl border border-white/20 shadow-2xl rounded-[32px] overflow-hidden z-[60] flex items-center justify-center cursor-pointer pointer-events-auto ring-1 ring-black/5"
         style={{ width: mmWidth, height: mmHeight }}
         onClick={(e) => {
           if (!isClient) return;
           const rect = e.currentTarget.getBoundingClientRect();
           const clickX = e.clientX - rect.left;
           const clickY = e.clientY - rect.top;
           
           const mapX = (clickX - (mmWidth / 2)) / minimapScale;
           const mapY = (clickY - (mmHeight / 2)) / minimapScale;

           setCamera(prev => ({ 
             ...prev, 
             x: -(mapX - (window.innerWidth / prev.scale / 2)), 
             y: -(mapY - (window.innerHeight / prev.scale / 2))
           }));
         }}
    >
      <div 
        className="relative" 
        style={{ transform: `scale(${minimapScale})`, width: 0, height: 0, position: 'absolute', top: '50%', left: '50%' }}
      >
        {Array.from(layerIds).map((id) => {
          const layer = layers[id];
          if (!layer) return null;
          
          const { x, y, width, height, fill, type } = layer;
          
          return (
            <div 
              key={id as string} 
              className="absolute opacity-80"
              style={{
                transform: `translate(${x}px, ${y}px)`,
                width: width,
                height: height,
                backgroundColor: fill ? colorToCss(fill) : "#ccc",
                borderRadius: type === LayerType.Ellipse ? "50%" : type === LayerType.Note ? "8px" : "4px",
                boxShadow: "0 1px 2px rgba(0,0,0,0.1)"
              }}
            />
          );
        })}
        {isClient && (
          <div 
            className="absolute border-2 border-primary shadow-sm bg-primary/10"
            style={{
              transform: `translate(${-camera.x / camera.scale}px, ${-camera.y / camera.scale}px)`,
              width: window.innerWidth / camera.scale,
              height: window.innerHeight / camera.scale,
              transition: "all 0.1s ease"
            }}
          />
        )}
      </div>
    </div>
  );
};
