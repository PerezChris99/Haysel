import React from "react";

export function ParallaxHero({config,children,aside}){
  return <section className={`hero hero--${config.heroVariant||"default"}`} aria-label={config.heroLabel||"Haysel introduction"}>
    <div className="hero-content">
      <div className="hero-copy">{children}</div>
      <figure className="hero-visual">
        <img
          className="hero-photo"
          src={config.heroImage}
          alt=""
          style={{objectPosition:config.heroPosition||"center"}}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        {aside&&<div className="hero-aside">{aside}</div>}
        <figcaption className="hero-caption">
          <a href={config.heroCreditUrl} target="_blank" rel="noreferrer">{config.heroCredit}</a>
        </figcaption>
      </figure>
    </div>
  </section>;
}
