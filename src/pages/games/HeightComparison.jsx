import { useEffect, useId, useRef, useState } from 'react';
import { HEIGHT_ATLASES, heightDisplayLabel } from '../../lib/heightGuesser.js';
import styles from './HeightGuesser.module.css';

function ObjectOutline({ id }) {
    switch (id) {
        case 'box': return <><rect x="2" y="2" width="96" height="96" rx="3" /><path d="M4 24h92M4 76h92M24 24v52m52-52v52M5 5l90 90M95 5 5 95" /></>;
        case 'door': return <><path d="M2 99V2h42v97M7 99V7h32v92" /><path d="M12 14h22v35H12zm0 42h22v34H12z" /><circle cx="32" cy="53" r="1.5" /></>;
        case 'car': return <><path d="M8 83V40L23 7h74l15 33v43ZM17 36l11-22h64l11 22Z" /><path d="M11 83v15h15V83m68 0v15h15V83M7 39H2v12h6m105-12h5v12h-6M11 73h98M39 54h42v11H39Z" /><rect x="16" y="49" width="19" height="12" rx="3" /><rect x="85" y="49" width="19" height="12" rx="3" /><path d="M44 57h32m-32 5h32M40 77h40" /></>;
        case 'lamp': return <><path d="M13 98h15l-4-7V19q0-12 9-12h5V2H22Q14 2 14 17v74Z" /><path d="M27 8v7h11V8M11 98h19" /></>;
        case 'boat': return <><path d="M4 76h116l-16 20H23ZM62 76V2l48 67H66M57 16 15 69h42Z" /><path d="M4 99h117M32 85h57" /></>;
        case 'house': return <><path d="M3 43 62 2l60 41M12 38v60h101V38M87 19V6h14v22" /><path d="M50 98V65h25v33M25 51h16v20H25zm60 0h16v20H85zM4 98h117" /></>;
        case 'bus': return <><path d="M5 88V10q0-8 8-8h34q8 0 8 8v78ZM10 88v10h10V88m20 0v10h10V88" /><path d="M10 17h40v25H10Zm0 33h40v23H10ZM30 17v25m0 8v23M2 28h3m50 0h3M20 79h20m-20 5h20" /><rect x="10" y="78" width="6" height="7" rx="1" /><rect x="44" y="78" width="6" height="7" rx="1" /><path d="M17 8h26" /></>;
        case 'container': return <><rect x="2" y="2" width="90" height="96" rx="2" /><path d="M8 8h78v84H8ZM47 8v84M20 13v74m15-74v74m24-74v74m15-74v74M14 43h12m3 0h12m12 0h12m3 0h12M14 74h12m3 0h12m12 0h12m3 0h12" /></>;
        case 'barrel': return <><path d="M15 5Q2 50 15 95m40-90q13 45 0 90M25 5q-5 45 0 90M45 5q5 45 0 90" /><ellipse cx="35" cy="5" rx="20" ry="3" /><ellipse cx="35" cy="95" rx="20" ry="3" /><path d="M9 25h52M6 34h58M6 66h58M9 75h52" /></>;
        case 'treasure-chest': return <><path d="M3 47V29Q3 3 28 3h74q25 0 25 26v18M3 47h124v50H3ZM17 47V28q0-12 12-12h72q12 0 12 12v19" /><path d="M3 57h51m22 0h51M23 48v49m84-49v49M3 85h124" /><rect x="54" y="43" width="22" height="29" rx="3" /><path d="M65 53v9" /></>;
        case 'chair': return <><path d="M10 55V3h45v52M17 10h31v34H17ZM6 56h53v9H6ZM10 65 6 98m49-33 4 33M15 84h35" /><path d="M25 12v30m15-30v30" /></>;
        case 'table': return <><path d="M3 3h154v13H3ZM11 16v82h13V16m112 0v82h13V16M24 28h112M24 80h112" /></>;
        case 'bicycle': return <><circle cx="30" cy="70" r="27" /><circle cx="130" cy="70" r="27" /><path d="m30 70 33-43 27 43H30l21-43h62l17 43M90 70l23-43-6-21h17M51 27l-5-13m-10 0h23M90 70l7 11h10" /><circle cx="90" cy="70" r="5" /></>;
        case 'refrigerator': return <><rect x="3" y="2" width="44" height="96" rx="3" /><path d="M3 34h44M10 12v14m0 16v23M8 98h5m24 0h5" /></>;
        case 'phone-booth': return <><path d="M3 97V15h36v82M2 14 8 3h26l6 11ZM1 97h40M8 19h26v73H8Z" /><path d="M8 31h26M8 51h26M8 72h26M21 19v73M29 56v9" /></>;
        case 'traffic-light': return <><rect x="3" y="2" width="28" height="63" rx="5" /><circle cx="17" cy="14" r="7" /><circle cx="17" cy="33" r="7" /><circle cx="17" cy="52" r="7" /><path d="M13 65v29H7v4h20v-4h-6V65M3 10H1m30 0h2M3 29H1m30 0h2M3 48H1m30 0h2" /></>;
        case 'vending-machine': return <><rect x="2" y="2" width="56" height="96" rx="3" /><path d="M8 10h32v61H8Zm0 20h32M8 50h32M18 10v61m12-61v61M46 16h6v12h-6ZM46 37h6m-6 7h6m-6 7h6M10 81h40v10H10Z" /></>;
        case 'palm-tree': return <><path d="M31 98q16-33 11-68M46 30q12 41 2 68M28 98h25M39 74l10 3m-7-23 10 3M43 40l9 2" /><path d="M44 28Q15-2 2 25q23-9 42 3ZM44 28Q39-8 66 4q-18 7-22 24ZM44 28Q71 5 83 32q-23-12-39-4ZM44 28Q15 19 9 50q20-22 35-22ZM44 28Q71 23 77 53q-18-22-33-25Z" /></>;
        case 'lighthouse': return <><path d="M8 98 15 31h20l7 67ZM12 31h26v-5H12ZM15 25V10h20v15M12 10l13-8 13 8ZM4 98h42" /><path d="M18 10v15m7-15v15m7-15v15M14 48h23M12 66h27M10 84h31M21 98V86h8v12M21 37h8v8h-8Z" /></>;
        case 'anchor': return <><circle cx="40" cy="12" r="10" /><path d="M35 22v56Q18 76 9 59l-7 5 2-23 20 9-9 3q8 11 20 12V34H21v-9h38v9H45v31q12-1 20-12l-9-3 20-9 2 23-7-5Q62 76 45 78v15l-5 5-5-5V78" /></>;
        case 'rowboat': return <><path d="M3 32q87-59 174 0L151 91q-61 13-122 0ZM3 32q87 35 174 0M18 45q72 26 144 0M38 63h104M46 77h88" /></>;
        case 'shed': return <><path d="M2 32 40 2l38 30M8 28v70h64V28M3 98h74M19 98V42h42v56M23 15h34M33 25h14M40 43v55" /><path d="M34 68v8m12-8v8" /></>;
        case 'motorcycle': return <><circle cx="31" cy="75" r="23" /><circle cx="151" cy="75" r="23" /><path d="M31 75 58 38h38l27 17h27l-6-27h-16M56 38 43 23H24m75 16 15-24h15M52 48l19 31h38l14-24M31 75h40M79 49h17v18H79ZM102 79l-9 16H57M11 45q21-13 42 2m75 1q26-12 47 5" /></>;
        case 'parking-meter': return <><rect x="3" y="2" width="19" height="42" rx="8" /><path d="M10 44v50H6v4h13v-4h-4V44M8 13h9v12H8Zm0 20h9M10 7h5" /></>;
        case 'potted-palm': return <><path d="M22 75h28l-5 23H27ZM35 75V29M35 42Q5 45 3 24q21-5 32 18ZM35 32Q12 15 26 2q17 7 9 30ZM35 38Q55 13 68 30q-7 19-33 8ZM35 55Q13 59 9 43q18-8 26 12ZM35 57q23-19 29-2-10 14-29 2Z" /></>;
        case 'hydrant': return <><path d="M17 31V17q0-15 16-15t16 15v14M13 31h40v9H13ZM19 40v48h28V40M13 88h40v10H13ZM19 48H5v22h14m28-22h13v22H47M27 15h12v10H27Z" /><circle cx="33" cy="59" r="9" /><path d="M3 45v28m59-28v28M32 50v18m-8-9h18" /></>;
        default: return null;
    }
}

function Silhouette({ character, height, x, baseline, filter, className }) {
    const atlas = HEIGHT_ATLASES[character.atlas || 'base'];
    const [cropX, cropY, cropWidth, cropHeight] = character.crop;
    const width = height * cropWidth / cropHeight;
    return <svg className={className} x={x - width / 2} y={baseline - height} width={width} height={height}
        viewBox={`${cropX} ${cropY} ${cropWidth} ${cropHeight}`} preserveAspectRatio="xMidYMax meet" overflow="hidden">
        <image href={atlas.path} width={atlas.width} height={atlas.height} filter={`url(#${filter})`} />
    </svg>;
}

function SilhouetteFilter({ id, color, radius }) {
    return <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer in="SourceAlpha" result="cleanAlpha"><feFuncA type="linear" slope="16" intercept="-15" /></feComponentTransfer>
        <feGaussianBlur in="cleanAlpha" stdDeviation="0.7" result="alpha" />
        <feMorphology in="alpha" operator="erode" radius={radius} result="inset" />
        <feComposite in="alpha" in2="inset" operator="out" result="edge" />
        <feFlood floodColor={color} floodOpacity=".24" result="wash" />
        <feComposite in="wash" in2="alpha" operator="in" result="fill" />
        <feFlood floodColor={color} result="ink" />
        <feComposite in="ink" in2="edge" operator="in" result="outline" />
        <feMerge><feMergeNode in="fill" /><feMergeNode in="outline" /></feMerge>
    </filter>;
}

export default function HeightComparison({ character, object, guess, actual = null, preview = false }) {
    const stage = useRef(null);
    const [size, setSize] = useState({ width: 800, height: 360 });
    const id = useId().replaceAll(':', '');
    useEffect(() => {
        const element = stage.current;
        const observer = new ResizeObserver(entries => {
            const { width, height } = entries[0].contentRect;
            setSize({ width, height });
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const baseline = Math.max(10, size.height - 18);
    const tallest = Math.max(180, object.height, guess, actual || 0);
    const characterAspect = character.crop[2] / character.crop[3];
    const scale = Math.max(0, Math.min((baseline - 16) / tallest,
        (size.width * 0.43 - 12) / (object.height * object.aspect),
        (size.width * 0.43 - 12) / (Math.max(guess, actual || 0) * characterAspect)));
    const objectHeight = object.height * scale;
    const objectWidth = objectHeight * object.aspect;
    // Keep an approximately 1.3px contour even when wide objects require zooming out.
    const outlineRadius = height => Math.max(1.8, Math.min(10, character.crop[3] * 1.3 / Math.max(1, height * scale)));
    return <div className={`${styles.comparison} ${preview ? styles.previewComparison : ''}`}>
        <div className={styles.stageLabels}>
            <div><strong>{object.name}</strong><span>{object.height} cm</span></div>
            <div><strong>{character.name}</strong>{heightDisplayLabel(character.label) && <span>{heightDisplayLabel(character.label)}</span>}</div>
        </div>
        <div className={styles.stage} ref={stage}>
            <svg width="100%" height="100%" viewBox={`0 0 ${size.width} ${size.height}`} role="img" shapeRendering="geometricPrecision"
                aria-label={`${object.name}: ${object.height} centimeters. ${character.name}: your estimate ${guess} centimeters.${actual ? ` Correct height ${actual} centimeters.` : ''}`}>
                <defs>
                    <SilhouetteFilter id={`${id}shape`} color="#f8de3c" radius={outlineRadius(guess)} />
                    <SilhouetteFilter id={`${id}correct`} color="#3cc3f8" radius={outlineRadius(actual || guess)} />
                </defs>
                <line x1="12" x2={size.width - 12} y1={baseline} y2={baseline} className={styles.groundLine} />
                <line x1={size.width / 2} x2={size.width / 2} y1="16" y2={baseline} className={styles.dividerLine} />
                <svg x={size.width * 0.25 - objectWidth / 2} y={baseline - objectHeight} width={objectWidth} height={objectHeight}
                    viewBox={`0 0 ${object.aspect * 100} 100`} className={styles.objectOutline}>
                    <ObjectOutline id={object.id} />
                </svg>
                {actual !== null && <Silhouette character={character} height={actual * scale} x={size.width * 0.75} baseline={baseline}
                    filter={`${id}correct`} className={styles.correctSilhouette} />}
                <Silhouette character={character} height={guess * scale} x={size.width * 0.75} baseline={baseline}
                    filter={`${id}shape`} className={styles.guessSilhouette} />
            </svg>
        </div>
        <div className={styles.stageLegend} aria-hidden="true">{actual !== null && <span><i /> Guess <i className={styles.correctDot} /> Actual</span>}</div>
    </div>;
}
