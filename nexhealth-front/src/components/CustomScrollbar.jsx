import { useCallback, useEffect, useRef, useState } from "react";

const MIN_THUMB_HEIGHT = 36;
const AUTO_HIDE_DELAY = 900;

function CustomScrollbar() {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const hideTimeoutRef = useRef(null);

  const [thumb, setThumb] = useState({ height: 0, top: 0 });
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);

  const measure = useCallback(() => {
    const doc = document.documentElement;
    const scrollHeight = doc.scrollHeight;
    const clientHeight = doc.clientHeight;

    if (scrollHeight <= clientHeight + 1) {
      setThumb({ height: 0, top: 0 });
      return;
    }

    const trackHeight = trackRef.current?.clientHeight ?? clientHeight;
    const rawHeight = (clientHeight / scrollHeight) * trackHeight;
    const height = Math.max(rawHeight, MIN_THUMB_HEIGHT);
    const maxTop = trackHeight - height;
    const scrollRange = scrollHeight - clientHeight;
    const scrollRatio = scrollRange === 0 ? 0 : doc.scrollTop / scrollRange;

    setThumb({ height, top: scrollRatio * maxTop });
  }, []);

  const flashVisible = useCallback(() => {
    setVisible(true);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = setTimeout(() => {
      if (!draggingRef.current) setVisible(false);
    }, AUTO_HIDE_DELAY);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(measure);

    const onScroll = () => {
      measure();
      flashVisible();
    };
    const onResize = () => measure();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(document.documentElement);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [measure, flashVisible]);

  const jumpToPointer = useCallback((clientY) => {
    const track = trackRef.current;
    if (!track) return;

    const doc = document.documentElement;
    const rect = track.getBoundingClientRect();
    const trackHeight = rect.height;
    const height = Math.max(
      (doc.clientHeight / doc.scrollHeight) * trackHeight,
      MIN_THUMB_HEIGHT,
    );
    const maxTop = trackHeight - height;
    const pointerTop = clientY - rect.top - height / 2;
    const clampedTop = Math.min(Math.max(pointerTop, 0), maxTop);
    const ratio = maxTop === 0 ? 0 : clampedTop / maxTop;

    window.scrollTo({
      top: ratio * (doc.scrollHeight - doc.clientHeight),
      behavior: "auto",
    });
  }, []);

  const handleThumbPointerDown = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();

      const doc = document.documentElement;
      const startClientY = event.clientY;
      const startScrollTop = doc.scrollTop;
      const trackHeight = trackRef.current?.clientHeight ?? doc.clientHeight;
      const scrollRange = doc.scrollHeight - doc.clientHeight;
      const thumbHeight = Math.max(
        (doc.clientHeight / doc.scrollHeight) * trackHeight,
        MIN_THUMB_HEIGHT,
      );
      const thumbTravel = trackHeight - thumbHeight;

      draggingRef.current = true;
      setDragging(true);
      setVisible(true);

      const handleMove = (moveEvent) => {
        const deltaY = moveEvent.clientY - startClientY;
        const scrollDelta =
          thumbTravel === 0 ? 0 : (deltaY / thumbTravel) * scrollRange;
        window.scrollTo({
          top: startScrollTop + scrollDelta,
          behavior: "auto",
        });
      };

      const handleUp = () => {
        draggingRef.current = false;
        setDragging(false);
        flashVisible();
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
      };

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
    },
    [flashVisible],
  );

  const handleTrackPointerDown = useCallback(
    (event) => {
      jumpToPointer(event.clientY);
      flashVisible();
    },
    [jumpToPointer, flashVisible],
  );

  if (thumb.height === 0) return null;

  return (
    <div
      ref={trackRef}
      onPointerDown={handleTrackPointerDown}
      className={`fixed inset-y-0 right-0 z-100 w-3.5 touch-none transition-opacity duration-300 ${
        visible || dragging ? "opacity-100" : "opacity-0"
      }`}
      role="presentation"
    >
      <div
        onPointerDown={handleThumbPointerDown}
        className={`absolute right-1 w-1.5 cursor-grab rounded-full transition-[background-color,width] duration-150 active:cursor-grabbing ${
          dragging
            ? "w-2 bg-blue-700"
            : "bg-blue-600/60 hover:w-2 hover:bg-blue-600/90"
        }`}
        style={{ height: thumb.height, top: thumb.top }}
      />
    </div>
  );
}

export default CustomScrollbar;
