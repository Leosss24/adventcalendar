import { CALENDAR_YEAR } from "./challenges";

// Midnight on December 25 in Europe/Madrid (CET).
export function christmasGiftAvailable(now: Date) {
  return now.getTime() >= Date.UTC(CALENDAR_YEAR, 11, 24, 23);
}

export function secretGiftStatus(gift: {code:string;discoveredAt:string|null}|null, solved24: boolean, now: Date, admin=false) {
  const discovered=!!gift?.discoveredAt&&solved24;
  const available=admin||(discovered&&christmasGiftAvailable(now));
  return {discovered,available,...(available?{code:gift?.code??""}:{})};
}
