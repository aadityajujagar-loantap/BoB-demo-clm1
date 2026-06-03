import { forwardRef, useImperativeHandle, useRef } from "react";
import { clampPercentage, cn, assetPath } from "@/lib/utils";
import { Input } from "@/components/ui/input";

const CardHeader = forwardRef<CardHeaderHandle, CardHeaderProps>(
  ({ title, subtitle, pclassName, weightage = false }, ref) => {

    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(
      ref,
      () => ({
        getValue: () => inputRef.current?.value ?? "",
      }),
      []
    );

    return (
      <div className="flex items-center justify-between w-full">
        
        <div>
          <h2 className="font-bold text-lg">{title}</h2>
          <p className={cn("text-sm text-muted-foreground", pclassName)}>
            {subtitle}
          </p>
        </div>

        {/* OPTIONAL WEIGHTAGE */}
        {weightage && (
          <div className="flex items-center text-sm font-semibold text-gray-500 space-x-2">
            Weightage
            <Input
              ref={inputRef}
              type="number"
              className="w-[70px] text-sm text-center border-gray-300 bg-white rounded-md"
              min={0}
              max={100}
              step={0.1}
              placeholder="0"
              onChange={(e) => {
                const num = parseFloat(e.target.value);
                if (inputRef.current) {
                  inputRef.current.value = clampPercentage(num).toString();
                }
              }}
            />
            <img src={assetPath("/images/icons/weightage_icon.svg")} alt="edit" />
          </div>
        )}

      </div>
    );
  }
);

export default CardHeader;