#include"stdio.h"
#include"ctype.h"

double bd09togcj02(double *bd_lon, double *bd_lat);
double wgs84_to_gcj02(double *lng, double *lat);
double transform_lat(double lng, double lat);
double transform_lng(double lng, double lat);
double gcj02ToBd09(double *ggLat, double *ggLgt);

double   pi = 3.1415926535897932384626;
double ee = 0.00669342162296594323;//克拉索索夫斯基椭球系数
double aa = 6378245.0;
double gcj02_to_wgs84(double *lng, double *lat);

//误差7-10m
//118.095055,24.640193 BD  
//118.088608,24.633849 CJ02
//118.083620,24.636278 WGS
//2438.1875 11805.0124 GPRMC
//118.088588,24.633982 
//GPS->2604.22321 = 26度04分13.3926秒 (0.22321*60秒) = 26.070386833度 (26+04/60 + 13.3926/3600)
int main()
{ 
   double gpslng=11805.0172;
   double gpslat=2438.1907;
   //GPS原始格式GPRMC转WGS-84
   double resultlng = (int)(gpslng/100) + (gpslng/100.0 - (int)(gpslng/100)) *100.0 / 60.0;
   double resultlat = (int)(gpslat/100) + (gpslat/100.0 - (int)(gpslat/100)) *100.0 / 60.0;
   double lng=resultlng;
   double lat=resultlat;
    wgs84_to_gcj02(&lng,&lat);
 //   gcj02ToBd09(&lat,&lng);

   printf("%lf,%lf\n",resultlat,resultlng);
   printf("%lf,%lf\n",lat,lng);
	return 0;
}
 /*
   *百度坐标系(BD-09) 与火星坐标系(GCJ-02)的转换
  *即百度转谷歌(国内)、高德、腾讯
  * @ parambd_lon
  * @ parambd_lat
  * @ returns{*[]}
 */

 
double bd09togcj02(double *bd_lon, double *bd_lat)
{
    double x = *bd_lon - 0.0065;
    double y = *bd_lat - 0.006;
    double z =  sqrt(x * x + y * y) - 0.00002 *  sin(y *   pi);
    double theta =  atan2(y, x) - 0.000003 *  cos(x *   pi);
    *bd_lon = z *  cos(theta);
    *bd_lat = z *  sin(theta);

}

double gcj02ToBd09(double *ggLat, double *ggLgt) 
{
    double z = sqrt(*ggLgt * (*ggLgt) + (*ggLat) * (*ggLat)) + 0.00002 * sin(*ggLat * pi);
    double theta = atan2(*ggLat, *ggLgt) + 0.000003 * cos(*ggLgt * pi);
    *ggLgt = z * cos(theta) + 0.0065;
    *ggLat = z * sin(theta) + 0.006;

    return 0;
  }
 

 /*
"""
  * 判断是否在国内，不在国内则不做偏移
  * @param lng
  * @param lat
  * @returns {boolean}
"""
 */

int out_of_china(double lng, double lat)
{
    // 纬度3.86~53.55,经度73.66~135.05
    if ((73.66 < lng < 135.05) && (3.86 < lat < 53.55))
    {
        return 0;
    }
        return 1;
}

 /*
  * 经纬度偏移转换
 */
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

/*
"""
  * WGS84转GCj02
  * @param lng
  *  @param lat
  *  @returns {*[]}
"""
*/

double wgs84_to_gcj02(double *lng, double *lat)
{
    if (out_of_china(*lng, *lat))
    {
        return 0;
    }
    else
    {
        double dlat = transform_lat(*lng - 105.0, *lat - 35.0);
        double dlng = transform_lng(*lng - 105.0, *lat - 35.0);
        double radlat = *lat / 180.0 *  pi;
        double magic =  sin(radlat);
        magic = 1 - ee * magic * magic;
        double sqrtmagic =  sqrt(magic);
        dlat = (dlat * 180.0) / ((aa * (1 - ee)) / (magic * sqrtmagic) *  pi);
        dlng = (dlng * 180.0) / (aa / sqrtmagic *  cos(radlat) *  pi);
        *lat = *lat + dlat;
        *lng = *lng + dlng;

    }
 
        return 1;   
}

// """
//   * GCJ02 转换为 WGS84
//   * @param lng
//   * @param lat
//   * @returns {*[]}
// """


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
        magic = 1 - ee * magic * magic;
        double sqrtmagic = sqrt(magic);
        dlat = (dlat * 180.0) / ((aa * (1 - ee)) / (magic * sqrtmagic) * pi);
        dlng = (dlng * 180.0) / (aa / sqrtmagic *  cos(radlat) * pi);
        double mglat = *lat + dlat;
        double mglng = *lng + dlng;
        *lng=*lng * 2 - mglng;
        *lat=*lat * 2 - mglat;

    }

}


