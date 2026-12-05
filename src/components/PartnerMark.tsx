import { useEffect, useState } from "react";
import { partnerImage, type PartnerId, type PartnerMotion } from "../data/partners";

export function PartnerMark({
  id,
  name,
  color,
  size = 44,
  motion = "idle",
}: {
  id: PartnerId;
  name: string;
  color: string;
  size?: number;
  motion?: PartnerMotion;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [id, motion]);

  return (
    <span className={`partner-mark partner-${id}`} style={{ width: size, height: size, background: color }} aria-hidden>
      {failed ? (
        name.slice(0, 1)
      ) : (
        <img src={partnerImage(id, motion)} alt="" onError={() => setFailed(true)} />
      )}
    </span>
  );
}
