// Signed distance markings follow the same 96 m intersections as the traffic AI.
// The derivatives along and across the road are very different near the horizon.
vec2 st=vStreet.xz;
vec2 grid=mod(st+48.,96.)-48.;
float along=max(abs(grid.x),abs(grid.y)),across=min(abs(grid.x),abs(grid.y));
bool avenue=abs(grid.x)<abs(grid.y);
float local=avenue?grid.x:-grid.y;
float track=avenue?grid.y:grid.x;
vec2 px=max(fwidth(st),vec2(.0004));
float ax=(avenue?px.x:px.y)*.59;
float az=(avenue?px.y:px.x)*.59;
float gap=length(px);

float grime=texture2D(map,st*.042+vec2(.141,-.347)).r;
float aggregate=texture2D(map,st*.271).r;
float flakes=texture2D(normalMap,st*.28).r;
float coarse=clamp((grime-.101)*10.,-.45,.36);
vec3 small=texture2D(wearMap,st*.061+vec2(.18)).rgb;
float dust=small.g-.5;
float variation=texture2D(wearMap,st*.028).b-.5;
float pits=texture2D(wearMap,st*.096+vec2(.244)).b-.5;
float surface=clamp(1.+coarse*.68+(aggregate-.10)*6.+variation*.45,.55,1.48);
float lanes=smoothstep(13.,16.,along);
float tracks=abs(abs(mod(across,5.)-2.5)-.86);
float tire=(1.-smoothstep(.04,.63,tracks))*lanes;
float cracks=texture2D(wearMap,st*.0335+vec2(.625,.219)).r;
float edgeNoise=min(small.r,cracks);
float pepper=5.8*smoothstep(.676,.849,small.g);
diffuseColor.rgb*=surface*(1.-tire*.124)*(.32+.7*edgeNoise);
diffuseColor.rgb*=vec3(1.29,1.64,2.12)*(1.+.19*dust+pepper*.264+variation*.93);
float curb=1.-smoothstep(.27,.65,10.-across);
diffuseColor.rgb*=1.-.66*curb;

// Aggregate shows through old thermoplastic paint. Chip marks span multiple
// sizes so their distribution remains legible when the camera is low.
float nick=.044*(small.b-.5)+dust*.024+(flakes-.5)*.16;
float chip=smoothstep(-.17,.051,variation*.49+pits*1.22+small.b-.371+2.8*(aggregate-.088)+dust*.22+(flakes-.48)*.71);
float yellow=band(across-.156,.073+nick*.32,ax)*aa(14.12,along,az);
float white=band(across-5.,.079+nick*.49,ax)*aa(19.2,along,az)*band(mod(along-1.25,9.1)-4.55,1.82,az);
float stripes=band(mod(local+.59,1.13)-.565,.289+nick,ax)*band(along-11.81,1.21+nick,az)*(1.-aa(9.42,across,ax));
float stop=band(along-14.3,.16+nick*.43,az)*aa(.33,local*sign(track),ax)*(1.-aa(9.16,across,ax));
float paint=clamp(yellow+white+stripes+stop,0.,1.)*(.03+.97*chip)*(.05+.95*edgeNoise)*(.78+.22*small.r);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.34,1.21,1.12),vec3(1.1,.47,.028),yellow),paint);

// Ground guidance is embedded under chipped thermoplastic rather than
// projected onto the car. Direction and stopping side follow the lane.
float mass=1.-smoothstep(.013,.302,gap);
float edgeWire=band(across-9.48,.055,ax)*aa(14.,along,az);
float meshLine=band(across-9.47,.154,ax)*aa(14.,along,az);
float incoming=aa(.139,local*sign(track),ax);
float towards=track*sign(local);
float distToLight=abs(towards-14.12);
float current=fract((clock*6.15+towards)/18.);
float dash=band(mod(towards+48.,3.)-1.5,.978,az);
float running=band(across-5.,.058,ax)*aa(15.1,along,az)*band(mod(along-.19,9.1)-4.55,.313,az);
float marker=band(across,.042,ax)*aa(15.,along,az)*band(mod(track+48.,3.)-1.5,.386,az);
vec2 traffic=texture2D(signalCells,(floor(st/96.+.5)+vec2(6.5,4.5))/vec2(7.,9.)).rg;
float phase=avenue?traffic.r:traffic.g;
vec3 command=phase>.8?vec3(.018,2.528,1.69):phase>.24?vec3(3.12,1.011,.018):vec3(4.88,.032,.009);
float inset=band(distToLight,.081,az)*incoming*aa(.54,across,ax)*(1.-aa(9.35,across,ax));
float breaks=band(mod(across,.445)-.2225,.156,ax);
float tide=smoothstep(.66,.91,current)*(1.-smoothstep(.982,.999,current));
float outline=edgeWire*(.082+.827*dash)*(.47+1.65*tide);
vec3 coldTrack=vec3(.006,1.03,1.64);
vec3 lights=vec3(0.);
lights+=coldTrack*outline;
lights+=vec3(.54,1.37,1.731)*running;
lights+=vec3(1.43,.648,.014)*marker;
lights+=command*inset*(.043+.92*breaks);
lights*=.32+.68*mass;
float inlet=band(distToLight,.129,az)*incoming*aa(.49,across,ax)*(1.-aa(9.46,across,ax));
diffuseColor.rgb*=1.-.762*clamp(meshLine+inlet,0.,1.);
float standing=inundation(st,-.67*coarse+.061*tire+.136*curb,variation);
vec2 gravel=texture2D(normalMap,st*.265).xy-.5;
float glaze=1.22-.51*tire-.62*paint;
diffuseColor.rgb*=mix(vec3(.952,1.09,1.19),vec3(.477,.517,.593),clamp(.41*wet+.66*standing,0.,1.));

