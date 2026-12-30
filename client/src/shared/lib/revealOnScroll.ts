export function revealOnScroll(element: HTMLElement | null) {
  if (!element) {
    return;
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        element.classList.add("arrived");
        observer.disconnect();
      }
    },
    { rootMargin: "0px 0px -4% 0px" },
  );

  observer.observe(element);
  return () => observer.disconnect();
}
