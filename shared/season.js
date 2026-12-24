// Snow that settles on whatever faces up. Wraps a landscape's fixed boxes and leaves animals and vehicles alone.
export function settle(T,land,base,{bare='0.'}={}){
 const depth={value:0},ground=base.clone();
 ground.onBeforeCompile=s=>{
  s.uniforms.uSnow=depth;
  s.vertexShader='varying vec3 vAt,vUp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  mat4 mm=modelMatrix;
  #ifdef USE_INSTANCING
  mm=modelMatrix*instanceMatrix;
  #endif
  vAt=(mm*vec4(position,1.)).xyz;vUp=normalize(mat3(mm)*normal);`);
  s.fragmentShader='varying vec3 vAt,vUp;uniform float uSnow;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 c=diffuseColor.rgb;bool water=c.b>c.r*1.7&&c.b>.045;
  if(uSnow>.01&&vUp.y>.45&&!water){
   float n=.5+.25*sin(vAt.x*.83+sin(vAt.z*.51)*2.)+.25*sin(vAt.z*1.17+vAt.x*.31);n+=${bare};
   diffuseColor.rgb=mix(c,vec3(.8,.87,.95),smoothstep(n-.16,n+.16,uSnow*1.12)*.94);
  }}`)};
 for(const m of land.children)if(m.isInstancedMesh&&m.material===base&&m.count>600)m.material=ground;
 let now=-1;
 // deep: 0 to 1. Eases in and out unless it is the first call.
 return (deep,dt)=>{now=now<0||!(dt<2)?deep:now+Math.max(-dt*.04,Math.min(dt*.06,deep-now));depth.value=now};
}
