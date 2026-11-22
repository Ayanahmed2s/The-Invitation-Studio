import { useEffect, useRef, useState } from 'react';

export default function DeviceFrame({ device, url }) {
  const box = useRef(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const element = box.current;
    if (!element) return;

    const fit = () => {
      const available = Math.min(device.show, element.clientWidth);
      if (available > 0) {
        setScale(available / device.width);
      }
    };

    fit();

    const observer = new ResizeObserver(fit);
    observer.observe(element);

    return () => observer.disconnect();
  }, [device]);

  return (
    <div
      ref={box}
      className={`device-wrapper device-${device.style}`}
      style={{ width: '100%', maxWidth: device.show, margin: '0 auto' }}
    >
      <div
        className="device-frame"
        style={{
          width: device.width * scale,
          height: device.height * scale,
          borderRadius: device.radius * scale,
          '--device-radius': `${device.radius * scale}px`,
        }}
      >
        <div className="device-camera">
          <span />
        </div>

        <div className="device-screen">
          <iframe
            src={url}
            title={`${device.name} preview`}
            sandbox="allow-scripts allow-same-origin allow-popups"
            style={{
              width: device.width,
              height: device.height,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              border: 0,
            }}
          />
        </div>

        {device.style === 'macbook' && (
          <div className="macbook-base" />
        )}
      </div>
    </div>
  );
}