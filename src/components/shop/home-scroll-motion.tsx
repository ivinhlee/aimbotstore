"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function HomeScrollMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {}, root);
      const registered = new WeakSet<HTMLElement>();
      const registerStories = () => {
        let added = false;
        context.add(() => {
          root.querySelectorAll<HTMLElement>("[data-home-story]").forEach((story) => {
            if (registered.has(story)) return;
            registered.add(story);
            added = true;
            ScrollTrigger.create({
              trigger: story,
              start: "top 78%",
              once: true,
              onEnter: () => {
                context.add(() => {
                  gsap.fromTo(
                    story.querySelectorAll<HTMLElement>("[data-home-reveal]"),
                    { y: 24, opacity: 0.72 },
                    {
                      y: 0,
                      opacity: 1,
                      duration: 0.8,
                      stagger: 0.1,
                      ease: "expo.out",
                      clearProps: "transform,opacity",
                    },
                  );
                });
              },
            });
          });
        });
        if (added) ScrollTrigger.refresh();
      };
      registerStories();
      const observer = new MutationObserver(registerStories);
      observer.observe(root, { childList: true, subtree: true });
      return () => {
        observer.disconnect();
        context.revert();
      };
    });

    return () => media.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
