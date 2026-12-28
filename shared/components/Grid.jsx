import React from "react";export function Grid({columns=2,children,className=""}){return <div className={`grid-${columns} ${className}`}>{children}</div>}
