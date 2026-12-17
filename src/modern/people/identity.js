// The eight outfits of Rio share a single face. All other identities are
// keyed to existing cast IDs. Rest coordinates remain in centimetres.
const hazel=0x6c5434,umber=0x562c23,amber=0x86522c,slate=0x485d68,green=0x455637
// Maturity and beard masks, jaw, chin, bridge, cheek, brow, lip, hairstyle, iris.
const cast=[
  [ 4, 4, .071,-.24, .13, .03,-.16, .08, .04,hazel],
  [ 8,11, .141,-.08,-.15, .04, .11, .13, .11,amber],
  [ 5, 0, .119, .41,-.19, .06, .18, .17, .73,umber],
  [ 3, 1,-.083,-.71, .24,-.03, .12,-.07, .51,slate],
  [ 4, 0, .027, .06, .13,-.01,-.07, .04,-.79,hazel],
  [ 6, 3,-.057,-.23,-.09, .051,-.25,.04, .08,green],
  [ 7, 8, .089,-.35,-.14, .079,.05,-.12,-.42,amber],
  ...Array(7).fill(null),
  [10, 8, .113,-.61, .22,-.016,-.16,-.113, .11,umber],
  [ 7, 6, .077,-.36, .05, .018,-.24,-.131, .17,amber],
  [ 3, 1,-.091, .11,-.07, .02, .26, .03, .77,hazel],
  [ 2, 0,-.045,-.09,-.23, .01, .276,-.046, .81,green],
  [10, 9, .161,-.37, .11, .01,-.32,-.084,-.77,umber],
  [ 5, 0, .101,-.21,-.15, .04, .05, .123,-.32,amber],
  [15,15, .135,-.77, .26, .056,-.26,-.17,-.39,slate],
  [11,13, .141, .23,-.03, .081, .193,.083,-.27,hazel],
  [ 8,11,-.043,-.31, .21,-.06, .136,.015, .95,hazel],
  [ 2, 0, .013,-.14, .084,.035, .21, .179, .74,green],
  [ 6, 5, .047,-.42, .17, .095,-.14, .13,-.67,slate],
  [ 3, 0, .011, .231,-.14, .01, .13, .18,-.78,green],
  [ 9, 0, .152,-.68, .13, .02,-.24,-.17,-.37,slate],
  [ 7, 0, .041,-.14, .24,-.02,-.12, .07, .49,umber],
  [15, 8, .126,-.52, .18,-.06,-.38,-.23,-.88,slate],
  [ 4, 0,-.016, .25, .042,.047, .27, .169, .21,amber]
]

const clamp=v=>v<0?0:v>1?1:v
function curve(t){
  t=clamp(t)
  return t*t*(3-2*t)
}
const band=(a,c,r)=>curve(1-Math.abs(a-c)/r)

export function identity(id,rio){
  const key=rio?0:id
  const [age,beard,jaw,chin,bridge,cheek,brow,smile,groom,iris]=cast[key]
  const crease=age/15
  return {
    detail:age+16*beard,iris,partRight:groom<0,
    // Only morph the CC0 head surface and its ocular elements. The original
    // head joint, eye weights, skull registration and collar remain fixed.
    face(pos,j,x,y,z){
      const ax=Math.abs(x)
      const front=curve((-z-2)/6)
      const lower=1-curve((y-155.34)/6.922)
      const base=curve((y-149.12)/4.06)
      const oval=band(y,161.38,5.21)
      const tip=front*band(y,161.36,3.871)*(1-curve((ax-1.52)/1.563))
      const lip=front*band(y,157.57,1.854)*(1-curve((ax-2.37)/1.39))
      const arch=band(y,167.36,1.636)*front*band(ax,3.921,3.118)
      const width=1+base*(.576*jaw*lower+cheek*oval*.691-.52*bridge*tip-.18*jaw*lip)
      const corner=curve((ax-.32)/1.937)
      const bridgeDepth=bridge*(1-.29*corner)
      const chinDepth=base*lower*front*(1-curve(ax/6.21))
      pos[j]*=width
      pos[j+1]+=chin*chinDepth+smile*lip*corner+arch*(brow+.097*(ax-3)*groom)
      pos[j+2]-=tip*bridgeDepth*2.159+.262*chinDepth-.097*crease*front*oval*corner
    },
    hair(pos,j,x,y,z){
      const root=curve((y-168.318)/9.81)
      const lock=curve((160.49-y)/14.37)
      const tips=lock*curve((z+6.9)/14.71)
      pos[j]+=groom*(1.831*root+.886*tips)
      pos[j+1]+=groom*(.861*root+.207*root*x+4.318*lock)
      pos[j+2]-=groom*(.616*root+.114*lock*x)
      if(key===2||key===4||key===27){
        // Bob, long cut and layered waves share a tapered crown. Their
        // shoulder line, curl direction and parting have distinct profiles.
        const curl=key===2?.83:key===4?-.74:.27
        const tip=curve((163.-y)/14.9)
        pos[j]+=curl*tip*(1.363*Math.sin(y*.387+x*.169)+.37*x/9)
        pos[j+1]+=curl*tip*(1.723+1.54*x/9)
      }else if(key===23||key===29||key===17){
        const bang=curve((y-165.86)/3.81)*curve((177.634-y)/5.918)*curve((-z-6.142)/5.1)
        const wave=key===29?1.742:key===23?1.317:.62
        pos[j+1]-=wave*bang*curve((x+4.291)/7.64)
        pos[j+2]-=.531*wave*bang
      }
      if(key===28){
        pos[j+1]-=curve((y-169.84)/9.45)*1.721
        pos[j+2]+=root*1.161
      }
    }
  }
}
