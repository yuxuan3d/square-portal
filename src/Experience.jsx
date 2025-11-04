import { shaderMaterial, Center, useTexture, OrbitControls, useGLTF } from '@react-three/drei'
import portalVertexShader from './shaders/portal/vertex.glsl'
import portalFragmentShader from './shaders/portal/fragment.glsl'
import * as THREE from 'three'
import { useFrame, extend } from '@react-three/fiber'
import { useRef } from 'react'
import { useControls, folder } from 'leva' // <-- 1. Import leva
import { use } from 'react'

// 2. Add new uniforms to the material definition with defaults
const PortalMaterial = shaderMaterial(
    {
        uTime: 0,
        uShapeMask: null,
        uRedStart: 0.4,
        uGreenStart: 0.15,
        uBlueStart: 0.1,
        uBlendEnd: 0.55,
        uGain: 0.4,
        uOffset: -0.08,
        uFadeEdge: 0.1,
        uAspect: 1.0
    },
    portalVertexShader,
    portalFragmentShader
)

extend({PortalMaterial})

export default function Experience()
{
    const portal = useGLTF('./model/portal.glb')
    console.log(portal.nodes.Portal)

    const edge = useGLTF('./model/portal_edge.glb')

    const shapeMaskTexture = useTexture('./model/portal-mask.png') // Assuming this is your mask
    
    const planeWidth = 16;
    const planeHeight = 9;
    const planeAspect = planeWidth / planeHeight;

    // 3. Define the controls
    const controls = useControls({
        'Blend': folder({
            redStart: { value: 0.4, min: 0.0, max: 1.0, step: 0.01 },
            greenStart: { value: 0.15, min: 0.0, max: 1.0, step: 0.01 },
            blueStart: { value: 0.1, min: 0.0, max: 1.0, step: 0.01 },
            blendEnd: { value: 0.55, min: 0.0, max: 1.0, step: 0.01 },
            fadeEdge: { value: 0.0, min: 0.0, max: 0.5, step: 0.01, label: 'Edge Fade Width' },
            planeAspect: { value: 1.0, min: 0.1, max: 10.0, step: 0.01, label: 'Plane Aspect Ratio' }
        }),
        'Noise': folder({
            uGain: { value: 0.4, min: 0.0, max: 10.0, step: 0.1, label: 'Contrast (Gain)' },
            uOffset: { value: -0.08, min: -1.0, max: 1.0, step: 0.01, label: 'Brightness (Offset)' }
        })
    })

    const portalMaterial = useRef()
    useFrame((state,delta) =>
    {
        portalMaterial.current.uTime += delta
    })

    return <>

        <color args={['#0f151a']} attach="background" />

        <OrbitControls makeDefault />
        <Center>
            
            <mesh geometry={portal.nodes.Portal.geometry}>
                <portalMaterial 
                    ref={portalMaterial} 
                    uShapeMask={shapeMaskTexture}
                    uRedStart={controls.redStart}
                    uGreenStart={controls.greenStart}
                    uBlueStart={controls.blueStart}
                    uBlendEnd={controls.blendEnd}
                    uGain={controls.uGain}
                    uOffset={controls.uOffset}
                    uFadeEdge={controls.fadeEdge}
                    uAspect={controls.planeAspect}
                    transparent={true}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
            
        </Center>
    </>
}