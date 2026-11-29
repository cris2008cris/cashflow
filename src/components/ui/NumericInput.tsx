import React from 'react';

export interface NumericInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: number | string | undefined | null;
  onChangeValue: (val: number) => void;
  placeholder?: string;
  className?: string;
  step?: string | number;
  min?: string | number;
  max?: string | number;
}

/**
 * Componente unificado de entrada numérica para FinEmpire 360:
 * - Elimina por completo el molesto cero antepuesto (si value es 0 o vacío, muestra placeholder).
 * - En focus selecciona automáticamente todo el texto para reemplazarlo al instante.
 * - Soporta paso decimal o entero, permitiendo borrar sin forzar el cero inmediato.
 */
export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChangeValue,
  placeholder = '0.00',
  className = '',
  step = 'any',
  min,
  max,
  ...props
}) => {
  // Si el valor es 0, undefined o null, dejamos el input visualmente vacío para mostrar el placeholder
  const displayVal = value === 0 || value === '0' || value === undefined || value === null ? '' : value;

  return (
    <input
      type="number"
      step={step}
      min={min}
      max={max}
      placeholder={placeholder}
      value={displayVal}
      onChange={(e) => {
        const str = e.target.value;
        if (str === '') {
          onChangeValue(0);
        } else {
          const num = Number(str);
          onChangeValue(isNaN(num) ? 0 : num);
        }
      }}
      onFocus={(e) => {
        // Selecciona todo el contenido al hacer clic o tab para que al escribir reemplace inmediatamente
        e.target.select();
      }}
      className={className}
      {...props}
    />
  );
};
