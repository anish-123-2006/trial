import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Text, Image, useTexture, Stars, Sparkles, PerspectiveCamera, Environment, OrbitControls, Html } from '@react-three/drei';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { getSponsors } from '../../services/mockData';
import SponsorModal from './SponsorModal';
import { useInView } from 'framer-motion';
import './sponsors.css';

// --- Constants ---
const PILLAR_SCALE = 0.035;

// --- 3D Pillar Component ---
const Pillar3D = ({
    position,
    rotation,
    sponsor,
    isActive,
    onClick,
    isModalOpen // Receive modal state
}) => {
    // Load OBJ
    const obj = useLoader(OBJLoader, '/base.obj');
    // const texture = useTexture('/pillar.png'); // Removed custom texture

    // Clone & Normalize
    const { scene: model, scaleAdjust, boxSize } = useMemo(() => {
        // ... (existing clone logic)
        const clone = obj.clone();

        // Auto-center and Scale
        const box = new THREE.Box3().setFromObject(clone);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Center the model
        clone.position.sub(center);

        // Normalize Scale
        const h = size.y || 1;
        const targetHeight = 140;
        const scaleFactor = targetHeight / h;

        return { scene: clone, scaleAdjust: isFinite(scaleFactor) ? scaleFactor : 1, boxSize: size };
    }, [obj]);

    // State for image error
    const [imgError, setImgError] = useState(false);
    const [hovered, setHovered] = useState(false);

    const groupRef = useRef();

    // Material Application
    useMemo(() => {
        model.traverse((child) => {
            if (child.isMesh) {
                // Using MeshPhysicalMaterial for a premium, polished look
                child.material = new THREE.MeshPhysicalMaterial({
                    color: '#151520', // Deep naval/sci-fi blue-black
                    emissive: '#000000',
                    emissiveIntensity: 0,
                    roughness: 0.2,   // Semi-polished
                    metalness: 0.8,   // Metallic feel
                    clearcoat: 1.0,   // High gloss top layer
                    clearcoatRoughness: 0.1,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0,
                    depthWrite: true,
                    flatShading: false,
                });
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
    }, [model, isActive]);


    // Refs for material updates
    const imageRef = useRef();
    const textRef = useRef();
    const symbolRef = useRef();
    const nameRef = useRef();

    // Float & Fade Animation
    useFrame((state) => {
        if (!groupRef.current) return;
        const t = state.clock.getElapsedTime();

        // Float
        groupRef.current.position.y = position[1] + Math.sin(t * 1.5 + position[0]) * 0.2;

        // --- Opacity Logic ---
        // Get world position to determine angle relative to center form camera POV
        // The group rotates, so we need the world position.
        const worldPos = new THREE.Vector3();
        groupRef.current.getWorldPosition(worldPos);

        // Calculate angle in radians. 
        // Camera is at +Z. Center is (0,0,0).
        // Front is +Z. Back is -Z.
        // angle = atan2(x, z). 
        // 0 is front. PI is back.
        const angle = Math.atan2(worldPos.x, worldPos.z);
        const angleDeg = Math.abs(angle * (180 / Math.PI));

        // Logic: Front 3 visible.
        // 10 sponsors = 36 deg each.
        // Front 1: 0 deg.
        // Front 2&3: +/- 36 deg.
        // Next 4&5: +/- 72 deg.
        // Cutoff between 36 and 72 is ~54.

        // Smooth transition zone
        // Fully visible < 45 deg
        // Fades out 45 -> 65 deg
        // Invisible > 65 deg

        let targetOpacity = 0;
        if (angleDeg < 45) {
            targetOpacity = 1;
        } else if (angleDeg < 65) {
            // Linear fade
            targetOpacity = 1 - ((angleDeg - 45) / (65 - 45));
        } else {
            targetOpacity = 0;
        }

        // Apply Opacity
        // Model Materials
        model.traverse((child) => {
            if (child.isMesh && child.material) {
                // Lerp for smoothness
                child.material.opacity += (targetOpacity - child.material.opacity) * 0.1;
                // Optimization: visible = opacity > 0.01
                child.visible = child.material.opacity > 0.01;
            }
        });

        // Content Opacity (Image, Text)
        // We use the same target opacity

        // Note: Drei Image and Text components handle opacity via props usually, 
        // but for smooth per-frame updates without re-renders, accessing material is better if possible.
        // However, Drei Text generates a mesh. We can access it via ref.

        // For Image (Drei): It has a mesh with material. 
        if (imageRef.current && imageRef.current.material) {
            imageRef.current.material.opacity = targetOpacity;
            imageRef.current.visible = targetOpacity > 0.01;
        }

        // For Text (Drei):
        if (textRef.current) {
            textRef.current.fillOpacity = targetOpacity;
            // textRef.current.visible = targetOpacity > 0.01; // fillOpacity handles visibility
        }
        if (nameRef.current) {
            nameRef.current.fillOpacity = targetOpacity;
        }
    });

    return (
        <group
            ref={groupRef}
            position={position}
            rotation={rotation}
            onClick={(e) => {
                e.stopPropagation();
                // Only allow clicking if visible
                const worldPos = new THREE.Vector3();
                groupRef.current.getWorldPosition(worldPos);
                const angle = Math.atan2(worldPos.x, worldPos.z);
                if (Math.abs(angle * (180 / Math.PI)) < 65) {
                    onClick(sponsor);
                }
            }}
            onPointerOver={() => {
                document.body.style.cursor = 'pointer';
                setHovered(true);
            }}
            onPointerOut={() => {
                document.body.style.cursor = 'auto';
                setHovered(false);
            }}
        >
            {/* The 3D Base Model */}
            <primitive
                object={model}
                scale={scaleAdjust * PILLAR_SCALE}
                rotation={[0, 0, 0]}
            />

            {/* Floating Info Group */}
            <group
                position={[0.5, 2.5, (boxSize.z * scaleAdjust * PILLAR_SCALE) / 2 + 0.06]}
                rotation={[0, 0, 0]}
                scale={[scaleAdjust * PILLAR_SCALE * 0.1, scaleAdjust * PILLAR_SCALE * 0.1, scaleAdjust * PILLAR_SCALE * 0.1]}
            >

                {/* Logo Image */}
                {sponsor.logo && !imgError ? (
                    <Image
                        ref={imageRef}
                        url={sponsor.logo}
                        scale={[3, 3]}
                        position={[0, 0.5, 0]}
                        transparent
                        opacity={0} // Controlled by logic
                        side={THREE.DoubleSide}
                        onError={() => setImgError(true)}
                    />
                ) : (
                    // Fallback Text
                    <group position={[0, 0.5, 0]}>
                        <Text
                            ref={symbolRef /* Actually used below as textRef but let's be safe */}
                            fontSize={1.5}
                            color={isActive ? "#00f3ff" : "#ffffff"}
                            anchorX="center"
                            anchorY="middle"
                            fillOpacity={0}
                        >
                            {sponsor.name.charAt(0)}
                        </Text>
                    </group>
                )}

                {/* Gamer Stats Panel - Only for active sponsor AND when modal is closed */}
                {isActive && !isModalOpen && (
                    <Html
                        position={[(boxSize.x * scaleAdjust * PILLAR_SCALE) / 2 + 0.05, 1.8, 0]} // Calculated edge position + small gap
                        transform
                        occlude
                        center // Centers the div on the anchor point
                        style={{
                            pointerEvents: 'none',
                            transform: 'translateX(50%)' // Shift right by 50% so left edge touches anchor
                        }}
                    >
                        <div className="sponsor-stats-panel">
                            <div className="stats-header">
                                <span className="stats-name">Sponsor</span>
                            </div>
                            <div className="stats-body">
                                <div className="stats-desc">
                                    {sponsor.description ? sponsor.description.substring(0, 80) + "..." : "Authorized Sponsor"}
                                </div>
                            </div>
                        </div>
                    </Html>
                )}
            </group>
        </group>
    );
};

// --- Rotating Ring Logic ---
const CarouselContent = ({ sponsors, targetRotation, setActiveIdx, onOpenModal, radius, isModalOpen }) => {
    const groupRef = useRef();
    const [active, setActive] = useState(0);

    useFrame(() => {
        if (!groupRef.current) return;

        // Smooth Lerp Rotation
        const target = targetRotation.current;
        const current = groupRef.current.rotation.y;
        const diff = target - current;

        // Easing
        groupRef.current.rotation.y += diff * 0.08;

        // Calculate Active Index
        const count = sponsors.length;
        const angleStep = (Math.PI * 2) / count;

        // Normalize current rotation
        let norm = -groupRef.current.rotation.y % (Math.PI * 2);
        if (norm < 0) norm += Math.PI * 2;

        // Find closest slot to 0 degrees
        const idx = Math.round(norm / angleStep) % count;
        if (idx !== active) {
            setActive(idx);
            setActiveIdx(idx);
        }
    });

    return (
        <group ref={groupRef}>
            {sponsors.map((s, i) => {
                const theta = (Math.PI * 2 / sponsors.length) * i;
                const x = Math.sin(theta) * radius;
                const z = Math.cos(theta) * radius;

                return (
                    <Pillar3D
                        key={s.id}
                        sponsor={s}
                        position={[x, -1.5, z]} // Moved upward from -3
                        rotation={[0, theta, 0]}
                        isActive={i === active}
                        onClick={onOpenModal}
                        isModalOpen={isModalOpen}
                    />
                )
            })}
        </group>
    );
}

// --- Scene Setup ---
const Scene = ({ sponsors, onOpenModal, targetRotationRef, isMobile, isModalOpen }) => {
    // Moved rotation state up or passed down ref
    const [, setActiveIdx] = useState(0);

    // Responsive Values
    const radius = isMobile ? 5 : 7;
    const cameraZ = isMobile ? 18 : 14;

    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 1, cameraZ]} fov={50} />
            {/* Manual control only, no continuous auto-rotation */}
            <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} autoRotate={false} />

            {/* --- User Requested Lights --- */}
            <ambientLight color="#1a2a4a" intensity={0.5} />

            {/* Top Light */}
            <pointLight position={[0, 4, 2]} color="#00eaff" intensity={4} distance={20} />

            {/* Rim Light (Back) */}
            <pointLight position={[0, 0, -5]} color="#5b7cff" intensity={3} distance={20} />

            {/* Atmosphere */}
            <Environment preset="city" blur={1} background={false} />



            {/* Content */}
            <CarouselContent
                sponsors={sponsors}
                targetRotation={targetRotationRef}
                setActiveIdx={setActiveIdx}
                onOpenModal={onOpenModal}
                radius={radius}
                isModalOpen={isModalOpen}
            />

            <Environment preset="city" />
        </>
    );
};

// --- Main Component ---
const SponsorsSection = () => {
    const [sponsors, setSponsors] = useState([]);
    const [selectedSponsor, setSelectedSponsor] = useState(null);
    const targetRotationRef = useRef(0);
    const containerRef = useRef();
    const isInView = useInView(containerRef, { amount: 0.1, once: false }); // Detect visibility
    const [isMobile, setIsMobile] = useState(false);

    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        // Fetch data
        getSponsors().then(res => {
            if (res.success) setSponsors(res.sponsors);
        });

        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Navigation Handlers
    const rotateAmount = sponsors.length > 0 ? (Math.PI * 2) / sponsors.length : Math.PI / 5;

    const handlePrev = (e) => {
        e.stopPropagation();
        targetRotationRef.current += rotateAmount;
    };

    // Auto-Rotation Timer
    useEffect(() => {
        if (sponsors.length === 0 || !isInView || isPaused || selectedSponsor) return; // Autoscropp pause on modal

        // Calculate angle for one step
        const step = (Math.PI * 2) / sponsors.length;

        const interval = setInterval(() => {
            // Rotate to next
            targetRotationRef.current -= step;
        }, 3000); // 3 seconds total cycle (allows for ~1s pause if transition is fast, or we can tune this)

        return () => clearInterval(interval);
    }, [sponsors, isInView, isPaused, selectedSponsor]);

    const handleNext = (e) => {
        e.stopPropagation();
        targetRotationRef.current -= rotateAmount;
    };

    if (sponsors.length === 0) return <div className="sponsors-stage">Loading...</div>;

    return (
        <div
            ref={containerRef}
            className="sponsors-stage"
            style={{
                background: "url('/bg.png') no-repeat center center/cover",
                height: '100vh',
                width: '100%',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Reverted optimization to ensure visibility. Will fix lag differently. */}
            <Canvas shadows dpr={[1, 2]}>
                <React.Suspense fallback={null}>
                    <Scene
                        sponsors={sponsors}
                        onOpenModal={setSelectedSponsor}
                        targetRotationRef={targetRotationRef}
                        isMobile={isMobile}
                        isModalOpen={!!selectedSponsor}
                    />
                </React.Suspense>
            </Canvas>

            {/* Navigation Buttons */}
            <button
                className="nav-btn prev"
                onClick={handlePrev}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                style={{
                    position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)',
                    background: 'rgba(0,0,0,0.5)', color: '#00f3ff', border: '1px solid #00f3ff',
                    borderRadius: '50%', width: '50px', height: '50px', cursor: 'pointer', zIndex: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
            >
                <ChevronLeft size={30} />
            </button>
            <button
                className="nav-btn next"
                onClick={handleNext}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                style={{
                    position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)',
                    background: 'rgba(0,0,0,0.5)', color: '#00f3ff', border: '1px solid #00f3ff',
                    borderRadius: '50%', width: '50px', height: '50px', cursor: 'pointer', zIndex: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
            >
                <ChevronRight size={30} />
            </button>

            <div className="click-hint">
                CLICK PILLARS TO VIEW DETAILS
            </div>

            {selectedSponsor && (
                <SponsorModal
                    sponsor={selectedSponsor}
                    onClose={() => setSelectedSponsor(null)}
                />
            )}
        </div>
    );
};

export default SponsorsSection;
