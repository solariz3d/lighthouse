// mktrial.cjs: the trial's own changes, each line found once or nothing is written. SCALE 1.5 fewer points each way
const fs=require('fs'),R='C:/consonance-scratch/e-d952-out/trial/app/',edits={
'vendor/three/build/three.nodes.js':[
 ["			positionLocal.assign( subBuild( this.positionNode, 'POSITION', 'vec3' ) );\n","			positionLocal.assign( subBuild( this.positionNode, 'POSITION', 'vec3' ) );\n			if ( builder.needsPreviousData() ) positionPrevious.assign( positionLocal );   // TRIAL: what a shader puts in its place is told as standing there; its own sway has no motion\n"],
 ["		// ALPHA TEST\n\n		let alphaTestNode = null;\n","		// TRIAL: no samples to spread a leaf's share of a point over, so it is spread over the frames: by a pattern that goes on with each\n\n		if ( this.alphaToCoverage === true && builder.needsPreviousData() ) diffuseColor.a.lessThan( trialPattern ).discard();\n\n		// ALPHA TEST\n\n		let alphaTestNode = null;\n"],
 ["class NodeMaterial extends Material {","const trialStep = /*@__PURE__*/ uniform( 0 ).onRenderUpdate( ( { frameId } ) => ( frameId % 64 ) * 5.588238 );\nconst trialPattern = /*@__PURE__*/ Fn( () => screenCoordinate.xy.add( trialStep ).dot( vec2( 0.06711056, 0.00583715 ) ).fract().mul( 52.9829189 ).fract().clamp( 0.004, 0.996 ) )();\n\nclass NodeMaterial extends Material {"]],
'vendor/three/build/three.webgpu.js':[
 ["	_generateTextureSample( texture, textureProperty, uvSnippet, depthSnippet, offsetSnippet, shaderStage = this.shaderStage ) {\n","	_generateTextureSample( texture, textureProperty, uvSnippet, depthSnippet, offsetSnippet, shaderStage = this.shaderStage ) {\n\n		// TRIAL: fewer points, but the pictures as sharp as for all of them\n		if ( shaderStage === 'fragment' && texture.isDepthTexture !== true && this.needsPreviousData() ) return this.generateTextureBias( texture, textureProperty, uvSnippet, '-0.585', depthSnippet, offsetSnippet, shaderStage );\n"],
 ["	generateTextureGrad( texture, textureProperty, uvSnippet, gradSnippet, depthSnippet, offsetSnippet, shaderStage = this.shaderStage ) {\n","	generateTextureGrad( texture, textureProperty, uvSnippet, gradSnippet, depthSnippet, offsetSnippet, shaderStage = this.shaderStage ) {\n\n		if ( this.needsPreviousData() ) gradSnippet = gradSnippet.map( ( g ) => `( ( ${ g } ) * 0.6667 )` );   // TRIAL\n"],
 ["				requiredLimits: parameters.requiredLimits\n			};","				requiredLimits: { ...parameters.requiredLimits, ...Object.fromEntries( [ 'maxColorAttachmentBytesPerSample', 'maxVertexAttributes', 'maxVertexBuffers', 'maxInterStageShaderVariables' ].map( ( k ) => [ k, adapter.limits[ k ] ] ).filter( ( [ , v ] ) => v ) ) }   // TRIAL: a fifth picture\n			};"]],
'home/world/scenepass.js':[
 ["export function makeScenePass(scene, camera, samples = 0) {","let moving = null; const withMotion = () => (moving = moving || mrt({ ...written().outputNodes, velocity }));   // TRIAL\nexport function makeScenePass(scene, camera, samples = 0, fewer = 0) {"],
 ["  p.setMRT(written());","  p.setMRT(fewer ? withMotion() : written()); if (fewer) p.setResolutionScale(1 / fewer);"],
 ["import { pass, mrt,","import { velocity, pass, mrt,"]],
'home/world/themes/og.js':[
 ["  let ssrPass = null;\n  const post = (scenePass) => {","  let ssrPass = null; const passes = [];\n  const post = (scenePass, fewer = 0) => {"],
 ["    W.ssr = { pass: ssrPass, scene: scenePass };","    passes.push(ssrPass); if (!fewer) W.ssr = { pass: ssrPass, scene: scenePass };"],
 ["    return finish(lit);\n","    if (fewer) { const low = rtt(lit); low.setResolutionScale(1 / fewer); const full = W.taau = taau(low, dep, scenePass.getTextureNode('velocity'), camera); W.low = low; return finish(vec4(full.getTextureNode().rgb, 1), full); }   // TRIAL\n    return finish(lit);\n"],
 ["  const finish = (lit) => {","  const finish = (lit) => {"],
 ["ssrPass.resolutionScale = f.ssr; };","for (const p of passes) p.resolutionScale = f.ssr; };"],
 ["import { mirrorRight } from '../depth.js';","import { mirrorRight } from '../depth.js';\nimport { taau } from '../../../vendor/three/addons/tsl/display/TAAUNode.js';   // TRIAL"]],
'home/world/themes/solar_carpark.js':[
 ["post: SAMPLES ? (sp) => vec4(w.post(sp).rgb, 1) : w.post };","post: SAMPLES ? (sp, fewer) => vec4(w.post(sp, fewer).rgb, 1) : w.post };"]],
'home/world/world.js':[
 ["    pp.outputNode = theme.post(scenePass);\n","    pp.outputNode = theme.post(scenePass);\n    // TRIAL: the same world drawn with 1.5 times fewer points each way and built up over the frames. W.fewer(yes): from the next frame on\n    let few = false; const fewPass = makeScenePass(scene, camera, 0, 1.5), fewPP = new THREE.RenderPipeline(renderer); fewPP.outputNode = theme.post(fewPass, 1.5); W.fewPass = fewPass;\n    W.fewer = (yes) => { few = !!yes; if (W.held) W.held.on(!few); if (W.replay) W.replay.on(!few); };\n"],
 ["      try { pp.render(); } finally {","      try { (few ? fewPP : pp).render(); } finally {"]]};
const out={};for(const [f,l] of Object.entries(edits)){let t=fs.readFileSync(R+f,'utf8').replace(/\r\n/g,'\n');for(const [a,b] of l){const n=t.split(a).length-1;if(n!==1)throw new Error(`${f}: ${n} times: ${a.trim().slice(0,90)}`);t=t.replace(a,()=>b)}out[f]=t}
for(const [f,t] of Object.entries(out))fs.writeFileSync(R+f,t);console.log('written',Object.keys(out).length)
