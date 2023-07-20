#include"stdio.h"
#include"ctype.h"
#include "math.h"

int LongLat2XY(double longitude,double latitude,double *X,double *Y);
int XY2LongLat(double X,double Y,double* longitude,double* latitude);
double gcj02_to_wgs84(double *lng, double *lat);
double Distance(double X1,double Y1,double X2,double Y2);
double Angle(double X1,double Y1,double X2,double Y2);

double pi = 3.1415926535897932384626;
double eex = 0.00669342162296594323;//克拉索索夫斯基椭球系数
double aa = 6378245.0;
//WGSL=118.083620,WGSB=24.636512
//X=39609715.464881,Y=2726223.028604

//X=39609588.267916,Y=2725086.794961
//cj021ng=118.082276,cj021at=24.626265
/*
pi<=>-pi
地图为真北方向

原点：X=39609715.464881,Y=2726223.028604
WGSL=118.083620,WGSB=24.636512

母鸡山：77度

厦门北站：168.341862度  
X=39608186.172793,Y=2726538.564685 
WGSL=118.068542,WGSB=24.639468 distance=1.561505km, Angle=168.341862

厦门欧特莱兹：-139.542094
X=39608100.574956，Y=2724845.83287
WGSL=118.067567,WGSB=24.624195 distance=2.122390km, Angle=-139.542094

天马山：-38.909917
X=39611249.806741,Y=2724984.532250 
WGSL=118.098674,WGSB=24.625223 distance=1.971821km, Angle=-38.909917

美人山：0.391418
X=39613406.433234,Y=2726248.243947
WGSL=118.120071,WGSB=24.636472 distance=3.691054km, Angle=0.391418
*/
int main()
{ 
   double X,Y;
   double gpslng=11805.0172;
   double gpslat=24.635903;

   double cj02lng=118.125028;
   double cj02lat=24.633799;

   //GPS原始格式GPRMC转WGS-84
   double resultlng = (int)(gpslng/100) + (gpslng/100.0 - (int)(gpslng/100)) *100.0 / 60.0;
   double resultlat = (int)(gpslat/100) + (gpslat/100.0 - (int)(gpslat/100)) *100.0 / 60.0;
  // printf("WGSL=%lf,WGSB=%lf\n",resultlng,resultlat);
   double lng=resultlng;
   double lat=resultlat;
   gcj02_to_wgs84(&cj02lng,&cj02lat);//gcj02_to_wgs84
   double WGS_L=cj02lng;
   double WGS_B=cj02lat;

   LongLat2XY(WGS_L,WGS_B,&X,&Y);
   printf("X=%lf,Y=%lf\n",X,Y);
   //printf("lng=%lf,lat=%lf",lng,lat);
   printf("WGS_L=%lf,WGS_B=%lf",WGS_L,WGS_B);
   printf("distance=%lfkm,Angle=%lf",Distance(39609715.464881,2726223.028604,X,Y)/1000,Angle(39609715.464881,2726223.028604,X,Y)/pi*180);
	return 0;
}

double Distance(double X1,double Y1,double X2,double Y2)
{
    
    return (sqrt(pow((X2 - X1), 2) + pow((Y2 - Y1), 2)));  
}

double Angle(double X1,double Y1,double X2,double Y2)
{
   return atan2((Y2-Y1),(X2-X1));
}

double transform_lat(double lng, double lat)
{

    double ret;
    ret = -100.0 + 2.0 * lng + 3.0 * lat + 0.2 * lat * lat + 0.1 * lng * lat + 0.2 *  sqrt( fabs(lng));
    ret += (20.0 *  sin(6.0 * lng * pi) + 20.0 *  sin(2.0 * lng *   pi)) * 2.0 / 3.0;
    ret += (20.0 *  sin(lat *   pi) + 40.0 *  sin(lat / 3.0 *   pi)) * 2.0 / 3.0;
    ret += (160.0 *  sin(lat / 12.0 *   pi) + 320 *  sin(lat *   pi / 30.0)) * 2.0 / 3.0;

    return ret;    
}

double transform_lng(double lng, double lat)
{
    double ret;
    ret = 300.0 + lng + 2.0 * lat + 0.1 * lng * lng + 0.1 * lng * lat + 0.1 *  sqrt( fabs(lng));
    ret += (20.0 *  sin(6.0 * lng *   pi) + 20.0 *  sin(2.0 * lng *   pi)) * 2.0 / 3.0;
    ret += (20.0 *  sin(lng *   pi) + 40.0 *  sin(lng / 3.0 *   pi)) * 2.0 / 3.0;
    ret += (150.0 *  sin(lng / 12.0 *   pi) + 300.0 *  sin(lng / 30.0 *   pi)) * 2.0 / 3.0;
    return ret;

}
// """
//   * GCJ02 转换为 WGS84
//   * @param lng
//   * @param lat
//   * @returns {*[]}
// """

int out_of_china(double lng, double lat)
{
    // 纬度3.86~53.55,经度73.66~135.05
    if ((73.66 < lng < 135.05) && (3.86 < lat < 53.55))
    {
        return 0;
    }
        return 1;
}

double gcj02_to_wgs84(double *lng, double *lat)
{
 
    if (out_of_china(*lng, *lat))
    {
        return 0;
    }
    else
    {
        double dlat = transform_lat(*lng - 105.0, *lat - 35.0);
        double dlng = transform_lng(*lng - 105.0, *lat - 35.0);
        double radlat = *lat / 180.0 * pi;
        double magic = sin(radlat);
        magic = 1 - eex * magic * magic;
        double sqrtmagic = sqrt(magic);
        dlat = (dlat * 180.0) / ((aa * (1 - eex)) / (magic * sqrtmagic) * pi);
        dlng = (dlng * 180.0) / (aa / sqrtmagic *  cos(radlat) * pi);
        double mglat = *lat + dlat;
        double mglng = *lng + dlng;
        *lng=*lng * 2 - mglng;
        *lat=*lat * 2 - mglat;

    }

    return 0;
}

 int LongLat2XY(double longitude,double latitude,double *X,double *Y)
{
    int ProjNo=0; int ZoneWide; //带宽
    double longitude1,latitude1, longitude0,latitude0, X0,Y0, xval,yval;
    double a, f, e2, ee, NN, T, C, A, M, iPI;
    iPI = 0.0174532925199433;  //3.1415926535898/180.0;
    ZoneWide = 3;  //3度带宽
    //ZoneWide = 6; 6度带宽
    //a=6378245.0; f=1.0/298.3; //54年北京坐标系参数
    //a=6378140.0; f=1/298.257; //80年西安坐标系参数
    a = 6378137.0; f = 1.0/298.257223563;//WGS84坐标系参数
    //ProjNo = (int)(longitude / ZoneWide) ;      //6度带
    //longitude0 = ProjNo * ZoneWide + ZoneWide / 2; //6度带
    ProjNo = (int)(longitude / ZoneWide+0.5) ;
    // ProjNo = (int)(longitude / ZoneWide) ; //--带号
    longitude0 = ProjNo * ZoneWide ; //--中央子午线
    longitude0 = longitude0 * iPI ;//--中央子午线转化为弧度
    latitude0=0;
    longitude1 = longitude * iPI ; //经度转换为弧度
    latitude1 = latitude * iPI ; //纬度转换为弧度
    e2=2*f-f*f;
    ee=e2*(1.0-e2);
    NN=a/sqrt(1.0-e2*sin(latitude1)*sin(latitude1));
    T=tan(latitude1)*tan(latitude1);
    C=ee*cos(latitude1)*cos(latitude1);
    A=(longitude1-longitude0)*cos(latitude1);

    M=a*((1-e2/4-3*e2*e2/64-5*e2*e2*e2/256)*latitude1-(3*e2/8+3*e2*e2/32+45*e2*e2*e2/1024)*sin(2*latitude1)
         +(15*e2*e2/256+45*e2*e2*e2/1024)*sin(4*latitude1)-(35*e2*e2*e2/3072)*sin(6*latitude1));

    xval = NN*(A+(1-T+C)*A*A*A/6+(5-18*T+T*T+72*C-58*ee)*A*A*A*A*A/120);
    yval = M+NN*tan(latitude1)*(A*A/2+(5-T+9*C+4*C*C)*A*A*A*A/24
                                +(61-58*T+T*T+600*C-330*ee)*A*A*A*A*A*A/720);
    //X0 = 1000000L*(ProjNo+1)+500000L; //6度带
    X0 = 1000000L*ProjNo+500000L;  //3度带
    Y0 = 0;
    xval = xval+X0; yval = yval+Y0;

    *X= xval;
    *Y= yval;
    //printf("%lf   %lf\r\n",xval,yval);
    return 1;
}


int XY2LongLat(double X,double Y,double* longitude,double* latitude)
{
    int ProjNo; int ZoneWide; //带宽
    double longitude1,latitude1, longitude0,latitude0, X0,Y0, xval,yval;
    double e1,e2,f,a, ee, NN, T,C, M, D,R,u,fai, iPI;
    iPI = 0.0174532925199433;  //3.1415926535898/180.0;
    ///a = 6378245.0; f = 1.0/298.3; //54年北京坐标系参数 f:扁率
    //a=6378140.0; f=1/298.257; //80年西安坐标系参数
    a = 6378137.0; f = 1.0/298.257223563;//WGS84坐标系参数
    ProjNo = (int)(X/1000000L) ; //查找带号
    // 	ZoneWide = 6; 6度带宽
    // 	longitude0 = (ProjNo-1) * ZoneWide + ZoneWide / 2; //计算每带中央子午线经度
    ZoneWide=3;   //3度带宽
    longitude0 =  ProjNo * ZoneWide;
    longitude0 = longitude0 * iPI ; //中央经线

    X0 = ProjNo*1000000L+500000L;
    Y0 = 0;
    xval = X-X0; yval = Y-Y0; //带内大地坐标
    e2 = 2*f-f*f;
    e1 = (1.0-sqrt(1-e2))/(1.0+sqrt(1-e2));
    ee = e2/(1-e2);
    M = yval;
    u = M/(a*(1-e2/4-3*e2*e2/64-5*e2*e2*e2/256));
    fai = u+(3*e1/2-27*e1*e1*e1/32)*sin(2*u)+(21*e1*e1/16-55*e1*e1*e1*e1/32)*sin(4*u)
          +(151*e1*e1*e1/96)*sin(6*u)+(1097*e1*e1*e1*e1/512)*sin(8*u);
    C = ee*cos(fai)*cos(fai);
    T = tan(fai)*tan(fai);
    NN = a/sqrt(1.0-e2*sin(fai)*sin(fai));// 字串1
    R = a*(1-e2)/sqrt((1-e2*sin(fai)*sin(fai))*(1-e2*sin(fai)*sin(fai))*(1-e2*sin(fai)*sin(fai)));
    D = xval/NN;
    //计算经度(Longitude) 纬度(Latitude)
    longitude1 = longitude0+(D-(1+2*T+C)*D*D*D/6+(5-2*C+28*T-3*C*C+8*ee+24*T*T)*D*D*D*D*D/120)/cos(fai);
    latitude1 = fai -(NN*tan(fai)/R)*(D*D/2-(5+3*T+10*C-4*C*C-9*ee)*D*D*D*D/24+(61+90*T+298*C+45*T*T-256*ee-3*C*C)*D*D*D*D*D*D/720);
    int g=0;
    //转换为度 DD
    *longitude = longitude1 / iPI;
    *latitude = latitude1 / iPI;

    return 1;
}


 

 
 