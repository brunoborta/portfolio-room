import { useState } from "react";
import { usesMouse } from "../utils/pointer";

// Where BortaOS is: the computer with a mouse, the phone on the desk on a
// touch screen.
export default function ContactPlace() {
  const [mouse] = useState(usesMouse);
  return mouse ? "computer" : "phone";
}
