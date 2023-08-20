using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace STM32_UM220_BC95_B5_Server
{
    public static class LatitudelongitudeTft
    {
        public static double Longitude { get; set; }
        public static double Latitude { get; set; }

        public static bool Transformation(double longitude, double latitude)
        {
            try
            {
                char[] c = longitude.ToString().ToCharArray();
                char[] c1 = latitude.ToString().ToCharArray();

                if (c.Length == 12 && c1.Length == 11)
                {
                    for (int i = 0; i < c.Length; i++)
                    {
                        if (i == 2)
                        {
                            Longitude = Convert.ToInt32(c[0].ToString() + c[1].ToString() + c[2].ToString());
                        }
                        if (i == 11)
                        {
                            Longitude += Convert.ToSingle(c[4].ToString() + c[5].ToString()) / 60 + Convert.ToSingle(c[6].ToString() + c[7].ToString() + "." + c[8].ToString() + c[9].ToString() + c[10].ToString() + c[11].ToString()) / 3600;
                        }
                    }

                    for (int i = 0; i < c1.Length; i++)
                    {
                        if (i == 1)
                        {
                            Latitude = Convert.ToInt32(c1[0].ToString() + c1[1].ToString());
                        }
                        if (i == 10)
                        {
                            Latitude += Convert.ToSingle(c1[3].ToString() + c1[4].ToString()) / 60 + Convert.ToSingle(c1[5].ToString() + c1[6].ToString() + "." + c1[7].ToString() + c1[8].ToString() + c1[9].ToString() + c1[10].ToString()) / 3600;
                        }
                    }


                }
                else if (c.Length == 10 && c1.Length == 9)
                {
                    for (int i = 0; i < c.Length; i++)
                    {
                        if (i == 2)
                        {
                            Longitude = Convert.ToInt32(c[0].ToString() + c[1].ToString() + c[2].ToString());
                        }
                        if (i == 9)
                        {
                            Longitude += Convert.ToSingle(c[4].ToString() + c[5].ToString()) / 60 + Convert.ToSingle(c[6].ToString() + c[7].ToString() + "." + c[8].ToString() + c[9].ToString()) / 3600;
                        }
                    }

                    for (int i = 0; i < c1.Length; i++)
                    {
                        if (i == 1)
                        {
                            Latitude = Convert.ToInt32(c1[0].ToString() + c1[1].ToString());
                        }
                        if (i == 8)
                        {
                            Latitude += Convert.ToSingle(c1[3].ToString() + c1[4].ToString()) / 60 + Convert.ToSingle(c1[5].ToString() + c1[6].ToString() + "." + c1[7].ToString() + c1[8].ToString()) / 3600;
                        }
                    }
                }
            }
            catch
            {
                return false;
            }

            return true;

        }
    }
}
