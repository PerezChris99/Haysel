import React from "react";export function Card({children,className="",...props}){return <section className={`panel ${className}`} {...props}>{children}</section>}
