import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };

export function messages(russian: boolean): typeof en {
  return russian ? ru : en;
}
