import { useId } from "react";
import { text, type Language } from "../../public/volta-rapida/i18n";
import { playableCircuits, type Circuit } from "./circuits";
import styles from "./racer.module.css";

export function CircuitPreview({ circuit }: { circuit: Circuit }) {
  return <img className={styles.circuitPreview} src={circuit.preview.image} style={{backgroundColor:circuit.preview.background}} alt="" width={540} height={204} decoding="async"/>;
}

export function CircuitPicker({ title, language, value, disabled, onChange }: {
  title: string;
  language: Language;
  value: string;
  disabled: boolean;
  onChange: (id: string) => void;
}) {
  const group = useId();
  return <fieldset className={styles.circuitPicker} disabled={disabled}>
    <legend>{title}</legend>
    <div className={styles.circuitChoices}>
      {playableCircuits.map(circuit => <label key={circuit.id} className={styles.circuitOption}>
        <input type="radio" name={group} value={circuit.id} checked={value === circuit.id}
          onChange={() => onChange(circuit.id)}/>
        <span className={styles.circuitCard}>
          <CircuitPreview circuit={circuit}/>
          <span className={styles.circuitCaption}>{text(language,circuit.nameKey)}</span>
        </span>
      </label>)}
    </div>
  </fieldset>;
}
