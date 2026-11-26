import { useEffect, useRef, useState } from "react";
import { FloatingInput } from "./FloatingInput";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { ConfirmPopup, confirmPopup } from "primereact/confirmpopup";
import { CharacterData } from "../constants";
import { deepKeys, getProperty } from "dot-prop";
import { AutoComplete } from "primereact/autocomplete";
// import useLocalStorageState from "use-local-storage-state";

type Box = {
  startPos: { x: number; y: number };
  endPos: { x: number; y: number };
};

export type InputType = "textarea" | "text" | "number" | "checkbox";
const defaultValues: Record<InputType, string | number | boolean> = {
  textarea: "Sample Text Area",
  text: "Single Line Text",
  number: "2",
  checkbox: true,
};
const textAlignClasses = ["text-left", "text-center", "text-right"] as const;
type InputSize = "small" | "medium" | "large" | "xlarge";
const sizeClasses: InputSize[] = ["small", "medium", "large", "xlarge"];

type InputProps = {
  box: Box;
  type: InputType;
  rotation: number;
  propertyName?: string;
  classes?: {
    size?: InputSize;
    textAlign?: string;
  };
};

const typeIcons: Record<InputType, string> = {
  textarea: "pi pi-book",
  text: "pi pi-minus",
  number: "pi pi-hashtag",
  checkbox: "pi pi-check-square",
};

const defaultLayout: InputProps[] = [
  {
    box: {
      startPos: {
        x: 115,
        y: 163,
      },
      endPos: {
        x: 265,
        y: 263,
      },
    },
    type: "textarea",
    rotation: 10,
    classes: {
      size: "large",
    },
    propertyName: "name",
  },
  {
    box: {
      startPos: {
        x: 300,
        y: 100,
      },
      endPos: {
        x: 450,
        y: 140,
      },
    },
    type: "text",
    rotation: -10,
    classes: {
      size: "medium",
      textAlign: "text-center",
    },
    propertyName: "background",
  },
  {
    box: {
      startPos: {
        x: 554.7400274470829,
        y: 136.48592809314576,
      },
      endPos: {
        x: 611.5949244013942,
        y: 184.39683328249362,
      },
    },
    type: "number",
    rotation: 9.2,
    classes: {
      size: "xlarge",
      textAlign: "text-center",
    },
    propertyName: "armor",
  },
  {
    box: {
      startPos: {
        x: 576,
        y: 74,
      },
      endPos: {
        x: 606,
        y: 104,
      },
    },
    type: "checkbox",
    rotation: 0,
    propertyName: "deprived",
  },
  {
    box: {
      startPos: {
        x: 545.0333404541016,
        y: 372,
      },
      endPos: {
        x: 594.0333404541016,
        y: 424,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "large",
    },
    propertyName: "gold",
  },
  {
    box: {
      startPos: {
        x: 135.8000030517578,
        y: 322,
      },
      endPos: {
        x: 194.8000030517578,
        y: 371,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "maxAttributes.str",
  },
  {
    box: {
      startPos: {
        x: 221.8000030517578,
        y: 322,
      },
      endPos: {
        x: 280.8000030517578,
        y: 371,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "maxAttributes.dex",
  },
  {
    box: {
      startPos: {
        x: 308.8000030517578,
        y: 322,
      },
      endPos: {
        x: 367.8000030517578,
        y: 371,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "maxAttributes.wil",
  },
  {
    box: {
      startPos: {
        x: 392.8000030517578,
        y: 322,
      },
      endPos: {
        x: 451.8000030517578,
        y: 371,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "maxAttributes.hp",
  },
  {
    box: {
      startPos: {
        x: 135.8000030517578,
        y: 381,
      },
      endPos: {
        x: 194.8000030517578,
        y: 429,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "attributes.str",
  },
  {
    box: {
      startPos: {
        x: 222.8000030517578,
        y: 381,
      },
      endPos: {
        x: 281.8000030517578,
        y: 429,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "attributes.dex",
  },
  {
    box: {
      startPos: {
        x: 308.8000030517578,
        y: 381,
      },
      endPos: {
        x: 367.8000030517578,
        y: 429,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "attributes.wil",
  },
  {
    box: {
      startPos: {
        x: 392.8000030517578,
        y: 381,
      },
      endPos: {
        x: 451.8000030517578,
        y: 429,
      },
    },
    rotation: 0,
    type: "number",
    classes: {
      textAlign: "text-center",
      size: "xlarge",
    },
    propertyName: "attributes.hp",
  },
];

export function BoxDrawer({ data, updateData }: { data: CharacterData; updateData: (property: string, value: any) => void }) {
  const [drawing, setDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [endPos, setEndPos] = useState({ x: 0, y: 0 });
  const [layout, setLayout] = useState<InputProps[]>(defaultLayout);
  const resizing = useRef(false);
  const rotateMode = useRef(false);
  const resizeCorner = useRef<"top-left" | "top-right" | "bottom-left" | "bottom-right" | null>(null);
  const prevMousePosition = useRef<{ x: number; y: number } | null>(null);
  const [focusedBoxIndex, setFocusedBoxIndex] = useState<number | undefined>(undefined);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [autocompleteItems, setAutocompleteItems] = useState(deepKeys(data).toSorted());

  // Move focused input with arrow keys in edit mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log("document.activeElement?.tagName", document.activeElement?.tagName);
      if (document.activeElement?.tagName !== "BODY") return;

      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        if (focusedBoxIndex === undefined || !editMode) return;
        let deltaX = 0;
        let deltaY = 0;
        if (e.key === "ArrowLeft") {
          deltaX = -1;
        } else if (e.key === "ArrowRight") {
          deltaX = 1;
        } else if (e.key === "ArrowUp") {
          deltaY = -1;
        } else if (e.key === "ArrowDown") {
          deltaY = 1;
        }
        if (e.shiftKey) {
          deltaX *= 10;
          deltaY *= 10;
        }
        // Pressing ctrl resizes the box instead of moving it
        if (e.ctrlKey) {
          // Right arrow increases width, left arrow decreases width, down arrow increases height, up arrow decreases height
          setLayout((prev) => {
            const updated = [...prev];
            const ta = { ...updated[focusedBoxIndex] };
            ta.box.endPos.x += deltaX;
            ta.box.endPos.y += deltaY;
            updated[focusedBoxIndex] = ta;
            return updated;
          });
          return;
        }

        if (deltaX !== 0 || deltaY !== 0) {
          e.preventDefault();
          setLayout((prev) => {
            const updated = [...prev];
            const ta = { ...updated[focusedBoxIndex] };
            ta.box = {
              startPos: {
                x: ta.box.startPos.x + deltaX,
                y: ta.box.startPos.y + deltaY,
              },
              endPos: {
                x: ta.box.endPos.x + deltaX,
                y: ta.box.endPos.y + deltaY,
              },
            };
            updated[focusedBoxIndex] = ta;
            return updated;
          });
        }
      }

      // Duplicate the focused box with Ctrl+D, positioning 10px down and to the right
      if (e.key === "d" && e.ctrlKey && focusedBoxIndex !== undefined) {
        e.preventDefault();
        setLayout((prev) => {
          const updated = [...prev];
          const boxToDuplicate = updated[focusedBoxIndex];
          const newBox = {
            ...boxToDuplicate,
            box: {
              startPos: {
                x: boxToDuplicate.box.startPos.x + 10,
                y: boxToDuplicate.box.startPos.y + 10,
              },
              endPos: {
                x: boxToDuplicate.box.endPos.x + 10,
                y: boxToDuplicate.box.endPos.y + 10,
              },
            },
          };
          updated.push(newBox);
          return updated;
        });
        setFocusedBoxIndex(layout.length); // Focus the newly duplicated box
      }

      // Delete the focused box with Delete
      if (e.key === "Delete" && focusedBoxIndex !== undefined) {
        e.preventDefault();
        setLayout((prev) => {
          const updated = [...prev];
          updated.splice(focusedBoxIndex, 1);
          return updated;
        });
        setFocusedBoxIndex(undefined);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedBoxIndex, editMode]);

  useEffect(() => {
    // Fetch background image
    const img = new Image();
    img.onload = () => {
      console.log("Image dimensions:", img.width, img.height);
      // Set the image as the background of the sheetRef
      if (sheetRef.current) {
        const aspectRatio = img.width / img.height;
        sheetRef.current.style.width = `1024px`;
        sheetRef.current.style.height = `${1024 / aspectRatio}px`;
        sheetRef.current.style.backgroundImage = `url(${img.src})`;
      }
    };
    img.onerror = (e) => {
      console.error("Failed to load image", e);
    };
    img.src = `${import.meta.env.BASE_URL}/Cairn-2e-Character-Sheet.png`;
  }, []);

  function searchProperties(e: { query: string }) {
    setAutocompleteItems(
      deepKeys(data)
        .filter((key) => key.toLowerCase().includes(e.query.toLowerCase()))
        .toSorted(),
    );
  }

  const rotatePoint = (x: number, y: number, cx: number, cy: number, angle: number) => {
    const radians = (angle * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const nx = cos * (x - cx) - sin * (y - cy) + cx;
    const ny = sin * (x - cx) + cos * (y - cy) + cy;
    return { x: nx, y: ny };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!editMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (resizing.current) return; // Prevent drawing if resizing

    setStartPos({ x, y });
    setEndPos({ x, y });
    setDrawing(true);
    setFocusedBoxIndex(undefined);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!editMode) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    if (drawing) {
      setEndPos({ x: clientX, y: clientY });
    } else if (resizing.current && focusedBoxIndex !== undefined && resizeCorner.current) {
      const resizedAreas = [...layout];
      const textArea = resizedAreas[focusedBoxIndex];
      if (rotateMode.current && prevMousePosition.current) {
        // Apply rotation changes
        const deltaX = clientX - prevMousePosition.current.x;
        const deltaY = clientY - prevMousePosition.current.y;

        // Adjust delta directions based on corner
        let deltaXAdj = deltaX;
        let deltaYAdj = deltaY;
        switch (resizeCorner.current) {
          case "bottom-left":
            deltaYAdj = -deltaY;
            break;
          case "top-right":
            deltaXAdj = -deltaX;
            break;
          case "top-left":
            deltaXAdj = -deltaX;
            deltaYAdj = -deltaY;
            break;
        }

        const deltaRotation = (deltaYAdj - deltaXAdj) * 0.15;
        textArea.rotation += deltaRotation;
      } else {
        // Calculate center of the box
        const centerX = (textArea.box.startPos.x + textArea.box.endPos.x) / 2;
        const centerY = (textArea.box.startPos.y + textArea.box.endPos.y) / 2;

        // Helper to rotate a point by angle (deg) around center
        const rotate = (pt: { x: number; y: number }, angle: number, cx: number, cy: number) => rotatePoint(pt.x, pt.y, cx, cy, angle);

        // Get current world positions of both corners
        let anchorLocal;
        switch (resizeCorner.current) {
          case "top-left":
            anchorLocal = { ...textArea.box.endPos };
            break;
          case "top-right":
            anchorLocal = { x: textArea.box.startPos.x, y: textArea.box.endPos.y };
            break;
          case "bottom-left":
            anchorLocal = { x: textArea.box.endPos.x, y: textArea.box.startPos.y };
            break;
          case "bottom-right":
            anchorLocal = { ...textArea.box.startPos };
            break;
        }
        // Compute anchor's world position before resize
        const anchorWorld = rotate(anchorLocal, textArea.rotation, centerX, centerY);

        // Compute new drag corner in local space
        const newDragLocal = rotatePoint(clientX, clientY, centerX, centerY, -textArea.rotation);
        let newStart = { ...textArea.box.startPos };
        let newEnd = { ...textArea.box.endPos };
        switch (resizeCorner.current) {
          case "top-left": {
            newStart = { x: newDragLocal.x, y: newDragLocal.y };
            const newCenter = { x: (newStart.x + anchorLocal.x) / 2, y: (newStart.y + anchorLocal.y) / 2 };
            const solvedEnd = rotatePoint(anchorWorld.x, anchorWorld.y, newCenter.x, newCenter.y, -textArea.rotation);
            newEnd = { x: solvedEnd.x, y: solvedEnd.y };
            break;
          }
          case "top-right": {
            const solveAnchor = () => {
              let ax = anchorLocal.x;
              let ay = anchorLocal.y;
              for (let i = 0; i < 3; ++i) {
                const cx = (ax + newDragLocal.x) / 2;
                const cy = (newDragLocal.y + ay) / 2;
                const solved = rotatePoint(anchorWorld.x, anchorWorld.y, cx, cy, -textArea.rotation);
                ax = solved.x;
                ay = solved.y;
              }
              return { ax, ay };
            };
            const { ax, ay } = solveAnchor();
            newStart = { x: ax, y: newDragLocal.y };
            newEnd = { x: newDragLocal.x, y: ay };
            break;
          }
          case "bottom-left": {
            const solveAnchor = () => {
              let ex = anchorLocal.x;
              let sy = anchorLocal.y;
              for (let i = 0; i < 3; ++i) {
                const cx = (newDragLocal.x + ex) / 2;
                const cy = (sy + newDragLocal.y) / 2;
                const solved = rotatePoint(anchorWorld.x, anchorWorld.y, cx, cy, -textArea.rotation);
                ex = solved.x;
                sy = solved.y;
              }
              return { ex, sy };
            };
            const { ex, sy } = solveAnchor();
            newStart = { x: newDragLocal.x, y: sy };
            newEnd = { x: ex, y: newDragLocal.y };
            break;
          }
          case "bottom-right": {
            const newCenter = { x: (anchorLocal.x + newDragLocal.x) / 2, y: (anchorLocal.y + newDragLocal.y) / 2 };
            const solvedStart = rotatePoint(anchorWorld.x, anchorWorld.y, newCenter.x, newCenter.y, -textArea.rotation);
            newStart = { x: solvedStart.x, y: solvedStart.y };
            newEnd = { x: newDragLocal.x, y: newDragLocal.y };
            break;
          }
        }
        // Enforce square aspect ratio for checkboxes
        if (focusedBoxIndex !== undefined && layout[focusedBoxIndex].type === "checkbox") {
          const w = newEnd.x - newStart.x;
          const h = newEnd.y - newStart.y;
          const size = Math.min(Math.abs(w), Math.abs(h));
          switch (resizeCorner.current) {
            case "bottom-right":
              newEnd = { x: newStart.x + size * Math.sign(w), y: newStart.y + size * Math.sign(h) };
              break;
            case "top-left":
              newStart = { x: newEnd.x - size * Math.sign(w), y: newEnd.y - size * Math.sign(h) };
              break;
            case "top-right":
              newEnd = { x: newStart.x + size * Math.sign(w), y: newEnd.y };
              newStart = { x: newStart.x, y: newEnd.y - size * Math.sign(h) };
              break;
            case "bottom-left":
              newStart = { x: newEnd.x - size * Math.sign(w), y: newStart.y };
              newEnd = { x: newEnd.x, y: newStart.y + size * Math.sign(h) };
              break;
          }
        }
        textArea.box.startPos = newStart;
        textArea.box.endPos = newEnd;
      }

      prevMousePosition.current = { x: clientX, y: clientY };
      setLayout(resizedAreas);
    }
  };

  const handleMouseUp = () => {
    if (!editMode) return;
    if (drawing) {
      setDrawing(false);
      const width = Math.abs(endPos.x - startPos.x);
      const height = Math.abs(endPos.y - startPos.y);

      if (width >= 20 && height >= 20) {
        const newBox = { startPos, endPos: { x: endPos.x - 10, y: endPos.y - 10 } };
        setLayout((prev) => [...prev, { box: newBox, value: "Text area", rotation: 0, type: "textarea" }]);
        setFocusedBoxIndex(layout.length); // Select the newly created box
      }
    } else if (resizing.current) {
      resizing.current = false;
      resizeCorner.current = null;
      rotateMode.current = false;
      prevMousePosition.current = null;
    }
  };

  const handleResizeStart = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right", index: number, shiftKey: boolean) => {
    setFocusedBoxIndex(index);
    resizing.current = true;
    resizeCorner.current = corner;
    rotateMode.current = shiftKey;
    prevMousePosition.current = null;
  };

  function handleBoxMouseDown(e: React.MouseEvent<HTMLDivElement>, index: number) {
    e.stopPropagation();
    setFocusedBoxIndex(index);
    // Start dragging if not resizing or drawing
    if (editMode && !resizing.current && !drawing) {
      const rect = e.currentTarget.getBoundingClientRect();
      prevMousePosition.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      resizing.current = false;
      resizeCorner.current = null;

      // Attach mousemove and mouseup listeners for dragging
      const handleDrag = (moveEvent: MouseEvent) => {
        const dx = moveEvent.movementX;
        const dy = moveEvent.movementY;
        setLayout((prev) => {
          const updated = [...prev];
          const ta = { ...updated[index] };
          ta.box = {
            startPos: {
              x: ta.box.startPos.x + dx,
              y: ta.box.startPos.y + dy,
            },
            endPos: {
              x: ta.box.endPos.x + dx,
              y: ta.box.endPos.y + dy,
            },
          };
          updated[index] = ta;
          return updated;
        });
      };
      const handleDragEnd = () => {
        window.removeEventListener("mousemove", handleDrag);
        window.removeEventListener("mouseup", handleDragEnd);
      };
      window.addEventListener("mousemove", handleDrag);
      window.addEventListener("mouseup", handleDragEnd);
    }
  }

  function cycleTextAlign() {
    if (focusedBoxIndex === undefined) return;
    setLayout((prev) => {
      const updated = [...prev];
      const currentAlign = updated[focusedBoxIndex].classes?.textAlign ?? "text-left";
      const currentIndex = textAlignClasses.indexOf(currentAlign as any);
      const nextIndex = (currentIndex + 1) % textAlignClasses.length;
      updated[focusedBoxIndex].classes = {
        ...updated[focusedBoxIndex].classes,
        textAlign: textAlignClasses[nextIndex],
      };
      return updated;
    });
  }

  function cycleSize() {
    if (focusedBoxIndex === undefined) return;
    setLayout((prev) => {
      const updated = [...prev];
      const currentSize = updated[focusedBoxIndex].classes?.size ?? "medium";
      const currentIndex = sizeClasses.indexOf(currentSize as any);
      const nextIndex = (currentIndex + 1) % sizeClasses.length;
      updated[focusedBoxIndex].classes = {
        ...updated[focusedBoxIndex].classes,
        size: sizeClasses[nextIndex],
      };
      return updated;
    });
  }

  function cycleType() {
    if (focusedBoxIndex === undefined) return;
    setLayout((prev) => {
      const updated = [...prev];
      const currentType = updated[focusedBoxIndex].type;
      const typeKeys = Object.keys(typeIcons) as InputType[];
      const currentIndex = typeKeys.indexOf(currentType);
      const nextIndex = (currentIndex + 1) % typeKeys.length;
      updated[focusedBoxIndex].type = typeKeys[nextIndex];
      return updated;
    });
  }

  const confirmRemoveInputs = (e: React.MouseEvent<HTMLButtonElement>) => {
    confirmPopup({
      target: e.currentTarget,
      message: "Biztosan törölsz minden mezőt?",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "reject",
      accept: () => {
        setLayout([]);
      },
    });
  };

  return (
    <>
      <div
        className='charsheet-image-container'
        ref={sheetRef}
        style={{ position: "relative", overflow: "hidden" }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}>
        {drawing && (
          <div
            style={{
              position: "absolute",
              left: `${Math.min(startPos.x, endPos.x)}px`,
              top: `${Math.min(startPos.y, endPos.y)}px`,
              width: `${Math.abs(endPos.x - startPos.x)}px`,
              height: `${Math.abs(endPos.y - startPos.y)}px`,
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              pointerEvents: "none",
            }}
          />
        )}
        {layout.map(({ box, propertyName, rotation, classes }, index) => (
          <div
            key={index}
            className={`floating-input-box ${focusedBoxIndex === index ? "selected" : ""} ${editMode ? "editable" : ""}`}
            style={{
              position: "absolute",
              left: `${Math.min(box.startPos.x, box.endPos.x)}px`,
              top: `${Math.min(box.startPos.y, box.endPos.y)}px`,
              width: `${Math.abs(box.endPos.x - box.startPos.x)}px`,
              height: `${Math.abs(box.endPos.y - box.startPos.y)}px`,
              // transform: `rotate(${rotation}deg)`,
              transform: `rotate(${Math.round(rotation / 5) * 5}deg)`,
            }}
            onMouseDown={(e) => handleBoxMouseDown(e, index)}>
            <FloatingInput
              type={layout[index].type}
              className={
                (editMode ? "editable " : "") +
                Object.keys(classes ?? {})
                  .map((key) => classes?.[key as keyof typeof classes])
                  .join(" ")
              }
              value={editMode ? defaultValues[layout[index].type] : getProperty(data, propertyName!, "")}
              onChange={(e: string | number | boolean) => {
                updateData(propertyName!, e);
              }}
            />

            {editMode &&
              ["top-left", "top-right", "bottom-left", "bottom-right"].map((corner) => (
                <div
                  key={corner}
                  className={`corner ${corner}`}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    handleResizeStart(corner as any, index, e.shiftKey);
                  }}
                />
              ))}
          </div>
        ))}
      </div>
      <div className='floating-tools'>
        {editMode && focusedBoxIndex !== undefined && (
          <>
            <AutoComplete
              dropdown
              value={layout[focusedBoxIndex]?.propertyName?.toString() ?? ""}
              className='bg-yellow-100 w-15rem text-0 text-sm'
              suggestions={autocompleteItems}
              completeMethod={searchProperties}
              pt={{
                input: {
                  root: {
                    className: "py-1",
                  },
                },
                dropdownButton: {
                  root: {
                    className: "p-0 w-2rem",
                  },
                },
              }}
              onChange={(e) => {
                const newName = e.target.value;
                setLayout((prev) => {
                  const updated = [...prev];
                  updated[focusedBoxIndex].propertyName = newName ?? "";
                  return updated;
                });
              }}
            />
            {/* <InputText
              size='small'
              className='bg-yellow-100 w-10rem p-1 text-0 text-sm'
              value={layout[focusedBoxIndex]?.propertyName?.toString() ?? ""}
              onChange={(e) => {
                const newName = e.target.value;
                setLayout((prev) => {
                  const updated = [...prev];
                  updated[focusedBoxIndex].propertyName = newName;
                  return updated;
                });
              }}
            /> */}
            <Button
              className='px-1 py-0'
              size='small'
              onClick={cycleTextAlign}
              tooltip='Szöveg igazítás'
              tooltipOptions={{ position: "bottom", mouseTrack: true, mouseTrackTop: 25, showDelay: 500 }}>
              <i className={`pi pi-${layout[focusedBoxIndex]?.classes?.textAlign?.replace("text", "align") || "align-left"}`} />
            </Button>
            <Button
              className='px-1 py-0'
              size='small'
              onClick={cycleSize}
              tooltip='Méret váltás'
              tooltipOptions={{ position: "bottom", mouseTrack: true, mouseTrackTop: 25, showDelay: 500 }}>
              <i className='pi pi-arrows-alt' />
            </Button>
            <Button
              className='px-1 py-0'
              size='small'
              onClick={cycleType}
              tooltip='Típus váltás'
              tooltipOptions={{ position: "bottom", mouseTrack: true, mouseTrackTop: 25, showDelay: 500 }}>
              <i className={`pi ${typeIcons[layout[focusedBoxIndex]?.type || "text"]}`} />
            </Button>
          </>
        )}
        <Button
          className='p-0'
          size='small'
          onClick={() => setEditMode(!editMode)}
          tooltip={editMode ? "Kész" : "Szerkesztés"}
          tooltipOptions={{ position: "bottom", mouseTrack: true, mouseTrackTop: 25, showDelay: 500 }}>
          <i className={`pi pi-${editMode ? "check" : "pen-to-square"}`} />
        </Button>
        {editMode && (
          <>
            <Button
              className='p-0'
              size='small'
              onClick={() => setSaveDialogOpen(true)}
              severity='warning'
              tooltip='Mentés'
              tooltipOptions={{ position: "bottom", mouseTrack: true, mouseTrackTop: 25, showDelay: 500 }}>
              <i className='pi pi-save' />
            </Button>
            <ConfirmPopup />
            <Button
              className='p-0'
              size='small'
              onClick={confirmRemoveInputs}
              severity='danger'
              tooltip='Törlés'
              tooltipOptions={{ position: "bottom", mouseTrack: true, mouseTrackTop: 25, showDelay: 500 }}>
              <i className='pi pi-trash' />
            </Button>
          </>
        )}
      </div>
      <Dialog
        visible={saveDialogOpen}
        onHide={() => setSaveDialogOpen(false)}
        header='Box adatok mentése'
        style={{ width: 600 }}
        modal
        footer={
          <div>
            <Button label='Bezár' icon='pi pi-times' onClick={() => setSaveDialogOpen(false)} className='p-button-text' />
          </div>
        }>
        <pre contentEditable>{JSON.stringify(layout, null, 2)}</pre>
      </Dialog>
    </>
  );
}

export default BoxDrawer;
