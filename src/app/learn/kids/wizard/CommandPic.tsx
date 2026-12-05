"use client";

import { useState } from "react";
import type { Command } from "./CommandMatch";

/** A command's picture. If the file is missing it shows a neutral "Picture" tile instead of a broken image. */
export default function CommandPic({ cmd, className = "" }: { cmd: Command; className?: string }) {
  const [missing, setMissing] = useState(false);
  return missing
    ? <span className={"cm-ph " + className} role="img" aria-label={cmd.alt}>Picture</span>
    // eslint-disable-next-line @next/next/no-img-element
    : <img className={className} src={cmd.image} alt={cmd.alt} draggable={false} onError={() => setMissing(true)} />;
}
