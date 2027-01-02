"use client";

import * as React from "react";
import { useScene } from "./scene";

export interface NightSkyProps {
  /** Where on Earth, as latitude and longitude. North and east are positive. */
  place?: readonly [latitude: number, longitude: number];
  /** A moment with its time zone, such as 2027-06-19T23:30:00+01:00. Left out, it is the sky at this minute. */
  at?: string;
  /** Which way you are looking. */
  facing?: "north" | "east" | "south" | "west" | number;
  /** How many times faster than real it turns. 1 is real and 0 stops it. */
  speed?: number;
  /** Joins up the constellations, one at a time, near the pointer or by themselves. */
  lines?: boolean;
  /** Writes their names beside them. */
  names?: boolean;
  /** The sky at the top and along the ground, as any two CSS colours. */
  colours?: readonly [top: string, ground: string];
  className?: string;
}

/**
 * 802 stars, down to about magnitude 4.4, six letters each: where they are, how bright and what colour.
 * Positions are from the Yale Bright Star Catalogue, 5th edition (Hoffleit and Warren, 1991).
 */
const STARS = "SAaEAHRENRILmCm1PlnGKYPYxptzPHOFwXQaN-dFQGUah3TREWLqUDPyipU0lgKiVC07jKXMMRl4Ysr_WnZzjycCZCUsp_af9PVebJiIKycC3LwGcJhMJkcBbCkQcFSnVteChZLsftu1S0fCOdiQfCOgqLgEYmHOgHO8flgD7CPTgEiaz5hHVwPLhCJFxvhTdg19hhTDWnhYxFTyiGWVK2imkyxiiDu-QuiRP-v-iIs1HdiqRrl1iH2eL1iCXUMjjIRBZnjCUNrWjIZOc7jqFqoWjjqppOjKGw-vjWydWqjCB8ZnjgPJfUkCAYqWkFDGsrktPdckkDloTEkfnm6Xkqu5kekL8kPVkuIXukkGfhlMkJh2OmlH2VuUlYYXQklvBz0HljOwf5lCpjpglHv2yUlsVgRymBYxK7mMFgvDmoAa1CmPjvzimIs5T0mjkcM-mCnNPKmCm6RBmDqsX9mEdb0DnHBLQ9nh5_jhnsvOSInC9gp-nvtzaanJfuzGnH412QnMTvVloF3ZsFogCh1moE9jlaoGY-McoDIGhdovlJPMoCd9nTpKsUcQpIOyZqpMgtZxpFgYN_pEyyVYpJbjnEpjowcqpFP-tPpFq6Y9pGFGnZpKPGT5pEhiXsqdp_iSqjD01bqKlGmjqVn8QqqCNNrzqscwObqdhqHbqCutSvqCTbS0qunVpoqew8VZqo0ujyqsrTesqtrv14qdjlS9qInmaTqLclJHrCO6d6rBsBnprevRhorjpkRXrCNseMrKusymrfBJEirWgrLHrCVrXXrSsgrPrXxQW_rgsRV_rBAmlarCixj5reOmYorbKarWsKqdJdsOudMQsqFSKHsO7fKlspKHolsF0rwDsG6GaRsORBoAsvKluOsDo2HlsHqnWusDrnW6sKzGYisQT4i9sFiftosE5aeBsbIOzCsYSOOAsk8lqwscKlbNsthVaIsGuwORsD67f5tfR9o8tpaCodtaNbvltUwRVMtfy6k7tHFwsctLPAnhtDgdX9tnjgXxtdJ6w-tEaGI3tOdxv1tj6ZSutEQ6VUtDSzXitFmxtotMvdRvtTGMe8tpk4Q5tDbquwutiEHyuDo75juIzO4Eufs_SeuC0Cp8ui2RawuaXziHufc4aQulwyS7ut3APMufPmTSujY8sPusZZLuuse7JmuGn_RCuCtRMGuuX_xFuMuAo1uJuAtGvqNouqvDRrQpvFZdyYvStu3XvEyCWavFM4ievSNlYDvqnOI5vNtPjVvj4lqwvfvjS1vj-F7nvgo9RjvC11ftvG5S5GvCH7RrvLKGFnvurfeVveyorovGT_Qnwrw9e_weBwq_wmMLMbwFSJJ_wMlnWhwiuUXHwC9GaYwIQqoAwuoMXBwwpH0_wjC8PZwdN6aPwFgs0SwJbSHGwFcGKEwFy_WKwkt4QowRU3XKwld_lfwHueL9wEv9ciwfLUJywd7K0swtObfJxDSBklxSWr1mxbzzhHxPkNfyxKpBQHxDFF2pxEXaiSxYiehNxtIPt0xvL8lpxMbbKMxs8hj2xFD7QmxtFCqhxTk3RLxCojNexdqrSWxCvZp3xZ3VIexL3W1-xdCM0kxVYfLCxDbaoVxPy8eRxFDDcYyjbbvRyIyOr3yHHQhKyJKtkcyESwWEyxVMNKyDosr2ye1Sm8yteKrxypt-lHyq85owye81NwyJEoaVyYoGuXyexNPqyDykYgykWEjRyrZ1jhyTbAl9yG843iygL8m0yfTkn0yPqNeyyGslt2yd7IiNyJJ7ciydO5jiyDaiMmyFezUryevAaiyNPbavyKmNPoyDA3c3zkGENszELeT-zEeMawzio_THzs1uIezZEXxTzmUporzetASfzCw853zT2JbjzeTel4zKmwqzzmppWAzog9KizpDvdGzhJHjNzdOHdkzFPUYBzSSWsFzKYKwxzHZXRnzQUrSgzxbJbnzffmgozUEEldzeXINMzDixGkzktGQ8zouuKbzFvXI-zk9bvDzFHkpszFKMojzF3AlMzSfXISzLLjlk0fh2ff0Qli250G3xLO0lBpzK0CpuVa0DwTOM0F9wYe0kZa2b0PqDlf0JXRUN0DpPqW0O5yaF0PI4YR0uM8iA0DaBJy0k_GhL0dFKNq0cKAol0Fv6qa0eP2a_0PfYw-0kqRhm0L1IiS0cNFg40DP-zT0fnZgr0H4Ovo0v4qti0RE9cV0jJecp0cU-Rl0gwVja0KJNjd0F5MYC0f9AdU0vNcun0kYMPQ0krpm00Oveg_0Ivu0O0k7_0x0WHmz41wLsmP1fO1Jy1bs4LA1t52Ef1f6-pB1SKBvJ1RWfIf1iy4YR1fzby_1e3Glq1G3dco1H8Ex41HTEG81gdDLF1eS2nU1aT0p51gz-yZ1L18wo1mIbv91faR0-1Opjjw1NvGwX1DPEfF1BPnYl1fb1aB1rMQVJ1fY2tF1Jb6LH1PsDgt1H0xmm1p-Awh1fJ_rf1IdCsL1glQRC1CndD51qwVqP1G004-1dL8lr1eXJPa1YXyKc1FcVO31Oev4q1up6pW1HxDnv1k7ofg1GJ_I92iPcN22LQ-UH2cTVWf2DbVRB2IcIjU2Eqhlk2TrXJX2ixkdE2nLSQ_2ihrOv2Iv1tQ2ownYh2NChts2KIiVs2UKCor2GMXa72hOuTZ2jSaXa2xhcGX2Ehf402ElSQE2CoiOr2GAbPv2gYpg12GaWpQ2kkDR-2jnQd-2QqiVn2CH2c22ieRMo2Eg5fx2Irjwe2EsKD92d1Lse2gWeen2H1AgX2d9zP62gK0iI2IXYPo2HZxfm2nduLC2lhQOJ2Dplav2fDDMX2FtWrA2H4th32UMSe02CUgcn2gzoZq2MBLQe2LXUmd2heZjw2R34up2IEEOj2fHwyx2ZRoZK2hUiGM2gqRUD2G8voY2hLvT63rP_Qy3jSOUc3CUnVt3MghNY3Eq_Yq3G1XGF3GPot73iXHTd3eYCu33SYgJ23DwChD3IzvRk3F7_Qi3g_XY33iFf5w3HQqdx3nTbH23a2Bw_3s_HLT3RFVYg3tHvOR36YHIZ3LbwFr3QnNSk3DGHsC3IXlWJ3mjyzj3Lqw013UrNZF3Ix6Gn3jzrQM3F2pqz3R84bL3t-_ic3RMse23EXaqO3fgYXN3PrjOL3hyqlX3hyvd93h5hwN3d8Pf93FNf1f3dfYiV3ribLr3DwQg53c20kB3EKosu3HLDw_3GLMdk3Pg0JQ3Dydvo3tIaxp4VeRiJ4GmQSi4Gmdyc4TnBOb4EnSTg4ooZP64DCHoo4iURpk4stUNG4qEnyB4GHGgH4CNLk04jSabu4qWKEq4RXUQ14ck3ln4soyLG4J4RZ44HZiK84HdVZg4hecZu4MmDd34U4-nD4i58064-ETuu4UGTHm4IIHXm4LO_jT4eqLmd4uHJR14gHGHv4GJYkm4iU3Ph4DcQED4tfaKQ4dgyH24tpoIb4jzGSh4IzHSB4k3pWb4v7-Qc4tHTxg4TQHjc4LS1ac4EaSau4dgPjH4f9YNQ4fxSOj4g1IRH4h5-pI4S7Ytb4q-HiA4TLVxO4eOZdO4eXAQu4KperK4E3YXB4S-Ivx4FRSnM4ETMf14HgUJC4PqZaD4gqkpk4l8uDE4MBe2Y5LQMoR5bXAiC5HsSTe5t7bdP5fKNTI5eugXa5O8eWZ5FKEoh5GT9rT5PmEwZ5Jk3Tw5rl6cW5nyCnU5S7V0S5O8vkV5TOtiH5EVMX35YsMvG5HJT1U5Rb6tD5d9KUc5e_Dcx5iLzn75Kw75X5FyGeU5iyVJ55E2p2Z5M3Xq75g5LIx5T9_d25tA5I85VHlto5PJoxJ5GKFXv5RktUQ5Qq9S75DsETq5Dst9L5d06rt5z4yuA5K6Fxi5EVCO55EslEc5h2Ibj5hDE_r6kDGwz6GGiPC6EHTbF6ELYNs6OMTur6kMQjn6MWWvX6sX8kO6Lb4U96qmk676qEsjQ6eQAwV6wg0Dz6Ehgut6VjMp66Vlagj6KrEv-6GvLbb6JHVjm6PI5Qs6YJgYU6FMXkd6KNvc56DiYRu6Mi_OQ6Do1O-6F3alv6g69bE6GCzi06eGljB6GJpgJ6VL1oH6NMjoK6EUmqR6icaMP6gfsT86FsDaG6d4-aB6d9pQi6R_liR6hK9x66ILXjK6GLzmY6INE3m6IONbU6BZp876rujVY6Ru9SR6hztQF6P6B1v6U612-6P7Hrz6S8EUg6H-CvZ6FKBot6FXQhN6Ce_ft6fybtI6w170H6KCnVk6DZaoL6shbaP6QpGtT6PMeZA6uT7jL6qXZbM6dfjJU6EmiCQ6nnoQg6Ep97q6IrAYl6b3Cfn6eDKzn6LFbg-6IRbXr6BXJKw6FgJJf6OiXOm6omPL96KpsQ36puRbc6Iw4s16jVue86eYuLj6ulaPy6WozVS6iuhhe6r6AUQ6G5-mL6jIhnB6gPVIo6MQsqf6gSj0x6cVsHn6FWQEd6jZpOd6LmgP36SwYJX6MBpr-7EB7Lk7HJXxE7oK4n27hM7jL7HN7ba7FP5Td7DXfiF7GhNqD7ilnRX7DwZna7Dux_y7IxCKJ7rx-tY7MyGme7KzZtk7l0Tfj7F7-w_7wBaJn7GBuqb7cF6jJ7dQvTg7fSgZ87GbBjj7q0dma7a0fmO7g1VTd7E_zSj7FOxmn75jHeC7HtEjn7FNBeE7NRjNL7HVcg17ldWQ-7KuRYg7RzSt77E1v7o7G45NA7M_Icv7E_fYq7qSOM87dTgXI7EVvZK7EoIgw7g6lMd7O_eoV7WTKqw7l3RlX7PCOun8EqNpR9aFDm3_Guxzn-Orc68-Q";
/** Which of those stars to join. */
const SHAPES: Readonly<Record<string, string>> = {
  "Orion": "9-51-54,24-65-6,65-27-51,9-296-24",
  "The Plough": "36-72-29-233-32-78-84-233",
  "The Little Bear": "48-759-642-719-56-183-801-719",
  "Cassiopeia": "71-64-88-107-250",
  "Cepheus": "85-215-212-289-243-85,215-289",
  "The Dragon": "67-128-800-378-67,378-184-417-311-204-119-514-230-340-446-422",
  "The Swan": "18-62-460-186,144-62-87-210",
  "The Lyre": "4-761-271-219-707-761",
  "The Eagle": "117-11-361-214,11-247-166,247-268",
  "The Dolphin": "533-336-390-676-796-336",
  "The Lion": "20-288-99-267-451-163,99-93-60-239-20,93-239",
  "The Twins": "15-44-795-162-146-228,15-547-291-395-40",
  "The Bull": "168-12-254-338-381-290-25,338-273",
  "The Charioteer": "5-38-101-25-110-5",
  "The Herdsman": "2-115-276-283-177-314-2-108",
  "The Northern Crown": "595-349-66-423-798-602",
  "Hercules": "200-471-132-293-200,132-124,471-199",
  "Pegasus": "89-82-52-135-89-256-294-80,82-157",
  "Andromeda": "52-222-53-70,53-439-797",
  "Perseus": "380-155-31-171-147-534-138,31-399-59-253",
  "The Ram": "799-103-46-334",
  "The Great Dog": "43-0-176-33-21,33-86",
  "The Little Dog": "7-152",
  "The Maiden": "326-457-339-777-14-248-252-339,252-136",
  "The Scorpion": "102-77-149,77-150-13-134-73-185-330-237-37-178-81-23-113",
  "The Teapot": "165-34-98-236-49-205-133-116-165,116-34,205-98,205-116",
  "The Southern Cross": "19-22,17-130",
  "The Centaur": "3-10-74-92-55,74-61-97",
  "The Southern Triangle": "39-139-148-39",
};
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
const FACING = { north: 0, east: 90, south: 180, west: 270 };
const RAD = Math.PI / 180;

const css = `
.nv-sky { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(var(--top), var(--ground)); pointer-events: none; }
.nv-sky canvas { display: block; width: 100%; height: 100%; }`;

let parsed: { ra: number; dec: number; size: number; tint: number }[] | undefined;
const stars = () => (parsed ??= Array.from({ length: STARS.length / 6 }, (_, star) => {
  const [a, b, c, d, size, tint] = [...STARS.slice(star * 6, star * 6 + 6)].map((letter) => LETTERS.indexOf(letter)) as [number, number, number, number, number, number];
  return { ra: ((a * 64 + b) / 4096) * 360, dec: ((c * 64 + d) / 4096) * 180 - 90, size: size / 10 - 1.5, tint: tint / 24 - 0.3 };
}));

/** How far the sky has turned over a place, in degrees. */
const turned = (when: number, longitude: number) => (280.46061837 + 360.98564736629 * (when / 86400000 - 10957.5) + longitude) % 360;

/** Where a star is for somebody standing there: degrees up from the ground, and round from north by way of east. Both star positions are in degrees. */
export function starAt(ra: number, dec: number, when: Date | number, [latitude, longitude]: readonly [number, number]) {
  const hour = (turned(Number(when), longitude) - ra) * RAD;
  const [sinLat, cosLat, sinDec, cosDec] = [Math.sin(latitude * RAD), Math.cos(latitude * RAD), Math.sin(dec * RAD), Math.cos(dec * RAD)];
  const up = Math.asin(sinLat * sinDec + cosLat * cosDec * Math.cos(hour));
  const round = Math.atan2(-cosDec * Math.sin(hour), sinDec * cosLat - cosDec * Math.cos(hour) * sinLat);
  return { up: up / RAD, round: (round / RAD + 360) % 360 };
}

/** The real stars over a real place at a real moment, slowly turning. Draws the constellations as you point at them. */
export function NightSky({ place = [51.48, 0], at, facing = "south", speed = 60, lines = true, names = true, colours = ["#060a18", "#1d2b4a"], className = "" }: NightSkyProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const toward = (typeof facing === "number" ? facing : FACING[facing]) * RAD;
  useScene(host, (canvas) => {
    const context = canvas.getContext("2d");
    if (!context) return null;
    const all = stars();
    const shapes = Object.entries(SHAPES).map(([name, runs]) => {
      const joined = runs.split(",").map((run) => run.split("-").map(Number));
      return { name, runs: joined, members: [...new Set(joined.flat())], lit: 0 };
    });
    // The band of the Milky Way, as soft patches along the plane of the galaxy.
    const band = Array.from({ length: 150 }, (_, patch) => {
      const noise = (n: number) => (Math.sin(patch * n) * 43758.5453) % 1;
      const along = (patch * 2.4 + noise(12.9) * 3) * RAD;
      const off = noise(78.2) * 7 * RAD;
      const [sinG, cosG] = [Math.sin(27.13 * RAD), Math.cos(27.13 * RAD)];
      const swing = 122.93 * RAD - along;
      const dec = Math.asin(Math.sin(off) * sinG + Math.cos(off) * cosG * Math.cos(swing));
      const ra = Math.atan2(Math.cos(off) * Math.sin(swing), Math.sin(off) * cosG - Math.cos(off) * sinG * Math.cos(swing));
      // Brightest towards the middle of the galaxy, in Sagittarius.
      return { ra: 192.86 + ra / RAD, dec: dec / RAD, size: 0.5 + Math.abs(noise(37.7)) * 0.7, glow: 0.35 + 0.65 * Math.cos(along / 2) ** 2 };
    });
    const soft = document.createElement("canvas");
    soft.width = soft.height = 64;
    const brush = soft.getContext("2d")!;
    const fade = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "rgb(205 216 255 / 0.9)");
    fade.addColorStop(0.35, "rgb(205 216 255 / 0.28)");
    fade.addColorStop(1, "rgb(205 216 255 / 0)");
    brush.fillStyle = fade;
    brush.fillRect(0, 0, 64, 64);

    const began = performance.now() / 1000;
    const moment = at ? Date.parse(at) : Date.now();
    const font = getComputedStyle(host.current!).fontFamily;
    let width = 0;
    let height = 0;
    let zoom = 1;
    let tilt = 0;
    let before = 0;
    let fall = { start: 6, x: 0, y: 0, dx: 0, dy: 0 };
    const spots = all.map(() => ({ x: 0, y: 0, up: 0, seen: false }));
    return {
      size(w, h, ratio) {
        width = w;
        height = h;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        // A hundred degrees across the longer side, with the ground just out of sight below.
        zoom = Math.max(w, h) / 1.865;
        tilt = 2 * Math.atan(h / zoom / 4) + 2 * RAD;
      },
      draw(now, hand, still) {
        const when = moment + (still ? 0 : (now - began) * 1000 * speed);
        const passed = Math.min(0.1, now - before);
        before = now;
        const [sinT, cosT] = [Math.sin(tilt), Math.cos(tilt)];
        // Looking up at the inside of a ball, laid flat without bending the shapes on it.
        const lay = (ra: number, dec: number) => {
          const { up, round } = starAt(ra, dec, when, place);
          const [sinU, cosU] = [Math.sin(up * RAD), Math.cos(up * RAD)];
          const side = round * RAD - toward;
          const ahead = sinT * sinU + cosT * cosU * Math.cos(side);
          const k = (2 / (1 + ahead)) * zoom;
          return { x: width / 2 + k * cosU * Math.sin(side), y: height / 2 - k * (cosT * sinU - sinT * cosU * Math.cos(side)), up, seen: ahead > -0.2 };
        };
        context.clearRect(0, 0, width, height);
        context.globalCompositeOperation = "lighter";
        for (const patch of band) {
          const { x, y, up, seen } = lay(patch.ra, patch.dec);
          if (!seen || up < -8) continue;
          const r = patch.size * zoom * 0.24;
          context.globalAlpha = 0.085 * patch.glow * Math.min(1, (up + 8) / 30);
          context.drawImage(soft, x - r, y - r, r * 2, r * 2);
        }
        all.forEach((star, index) => {
          const spot = Object.assign(spots[index]!, lay(star.ra, star.dec));
          if (!spot.seen || spot.up < -3 || spot.x < -20 || spot.y < -20 || spot.x > width + 20 || spot.y > height + 20) return;
          // Low down there is more air to look through, so stars are dimmer there and twinkle more.
          const low = Math.max(0, 1 - spot.up / 45);
          const twinkle = still ? 1 : 1 - (0.1 + low * 0.5) * (0.5 + 0.5 * Math.sin(now * (3 + (index % 7)) + index * 2.4)) ** 3;
          const r = 0.7 + Math.max(0, 4.7 - star.size) ** 1.35 * 0.2;
          context.globalAlpha = Math.min(1, 0.55 + (4.6 - star.size) * 0.22) * twinkle * (1 - low * 0.45);
          // Blue when hot and orange when not, as they really are, though much gentler.
          context.fillStyle = star.tint > 1.2 ? "#ffd3a6" : star.tint > 0.7 ? "#ffe9cf" : star.tint > 0.25 ? "#fffdf6" : "#d3e0ff";
          const halo = r * (star.size < 1.6 ? 5 : star.size < 3 ? 3.2 : 0);
          if (halo) context.drawImage(soft, spot.x - halo, spot.y - halo, halo * 2, halo * 2);
          context.beginPath();
          context.arc(spot.x, spot.y, r, 0, Math.PI * 2);
          context.fill();
        });
        context.globalCompositeOperation = "source-over";

        if (lines) {
          const inside = shapes.filter((shape) => shape.members.every((star) => spots[star]!.seen && spots[star]!.up > 0 && spots[star]!.x > 8 && spots[star]!.x < width - 8 && spots[star]!.y > 8 && spots[star]!.y < height - 8));
          const near = hand.on
            ? shapes.map((shape) => ({ shape, far: Math.min(...shape.members.map((star) => (spots[star]!.seen && spots[star]!.up > -2 ? Math.hypot(spots[star]!.x - hand.x, spots[star]!.y - hand.y) : 9999))) })).sort((a, b) => a.far - b.far)[0]!
            : undefined;
          const chosen = near ? (near.far < 90 ? near.shape : undefined) : inside[Math.floor(now / 7) % Math.max(1, inside.length)];
          for (const shape of shapes) {
            shape.lit = still ? Number(shape === chosen) : Math.max(0, Math.min(1, shape.lit + (shape === chosen ? 1 : -1.4) * passed));
            if (!shape.lit) continue;
            context.strokeStyle = context.fillStyle = "#dfe8ff";
            context.lineWidth = 1.25;
            context.globalAlpha = 0.72 * Math.min(1, shape.lit * 3);
            context.beginPath();
            let top = shape.members[0]!;
            for (const star of shape.members) if (spots[star]!.y < spots[top]!.y) top = star;
            for (const run of shape.runs) {
              run.slice(1).forEach((star, index) => {
                const [from, to] = [spots[run[index]!]!, spots[star]!];
                const long = Math.hypot(to.x - from.x, to.y - from.y);
                // Each line stops short of its stars, and is drawn from one towards the other.
                const grow = Math.max(0, Math.min(1, shape.lit * 2 - (index / run.length) * 0.9));
                const gap = Math.min(7, long / 3) / long;
                context.moveTo(from.x + (to.x - from.x) * gap, from.y + (to.y - from.y) * gap);
                const end = gap + (1 - 2 * gap) * grow;
                context.lineTo(from.x + (to.x - from.x) * end, from.y + (to.y - from.y) * end);
              });
            }
            context.stroke();
            if (!names) continue;
            context.globalAlpha = Math.max(0, shape.lit * 2 - 1);
            context.font = `600 15px ${font}`;
            const wide = context.measureText(shape.name).width;
            context.fillText(shape.name, Math.max(10, Math.min(width - wide - 10, spots[top]!.x + 12)), Math.max(22, spots[top]!.y - 12));
          }
        }

        // One falls every ten seconds or so.
        if (!still) {
          const age = now - began - fall.start;
          if (age > 0.9) fall = { start: now - began + 5 + Math.random() * 10, x: width * (0.15 + Math.random() * 0.7), y: height * (0.08 + Math.random() * 0.35), dx: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 160), dy: 90 + Math.random() * 90 };
          else if (age > 0) {
            const t = age / 0.9;
            const [x, y] = [fall.x + fall.dx * t, fall.y + fall.dy * t];
            const tail = context.createLinearGradient(x, y, x - fall.dx * 0.3, y - fall.dy * 0.3);
            tail.addColorStop(0, "#fff");
            tail.addColorStop(1, "rgb(255 255 255 / 0)");
            context.globalAlpha = Math.sin(t * Math.PI);
            context.strokeStyle = tail;
            context.lineWidth = 1.5;
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(x - fall.dx * 0.3, y - fall.dy * 0.3);
            context.stroke();
          }
        }
        context.globalAlpha = 1;
      },
    };
  }, [place.join(), at, toward, speed, lines, names].join("|"));
  return (
    <div ref={host} className={`nv-sky ${className}`} aria-hidden="true" style={{ "--top": colours[0], "--ground": colours[1] } as React.CSSProperties}>
      <style href="nv-night-sky" precedence="novara">{css}</style>
    </div>
  );
}
