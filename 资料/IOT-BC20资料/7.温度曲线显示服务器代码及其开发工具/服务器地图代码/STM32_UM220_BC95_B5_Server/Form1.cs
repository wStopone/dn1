using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Net.Sockets;
using System.Net;
using System.Threading;
using System.Windows.Forms.DataVisualization.Charting;

namespace STM32_UM220_BC95_B5_Server
{
    public partial class Form1 : Form
    {

        Thread threadResult;
        IPEndPoint iPEndPointServer;
        IPEndPoint iPEndPointClient;

        byte[] openBt;
        byte[] closeBt;

        int x = 0;

        UdpClient udp;

        List<int> xs = new List<int>();
        List<int> y1s = new List<int>();
        List<int> y2s = new List<int>();
        public Form1()
        {
            InitializeComponent();

            openBt = new byte[] { 0x55, 0x01, 0x01, 0x66 };
            closeBt = new byte[] { 0x55, 0x01, 0x00, 0x66 };

            IPAddress ip = null;

            foreach (IPAddress item in Dns.GetHostEntry(Dns.GetHostName()).AddressList)
            {
                if (item.AddressFamily == AddressFamily.InterNetwork)
                {
                    ip = item;
                    break;
                }
            }

            lb_ip.Text = ip.ToString();

            iPEndPointServer = new IPEndPoint(ip, 1001);

            iPEndPointClient = new IPEndPoint(IPAddress.Parse("127.0.0.1"), 1002);
        }



        private void btn_switch_Click(object sender, EventArgs e)
        {
            int portServer = int.Parse(txt_port.Text);
            if (btn_switch.Text == "启动监听")
            {
                try
                {
                    udp = new UdpClient(iPEndPointServer);

                    threadResult = new Thread(new ThreadStart(SocketResult));
                    threadResult.IsBackground = true;
                    threadResult.Start();

                }
                catch (Exception ex)
                {
                    MessageBox.Show(ex.Message);
                    return;
                }

                btn_switch.Text = "关闭监听";
                MessageBox.Show("服务启动成功");
            }
            else
            {
                udp.Close();
                threadResult.Abort();
                threadResult.Join();
                btn_switch.Text = "启动监听";
                MessageBox.Show("服务关闭成功");
            }
        }

        private void SocketResult()
        {
            while (true)
            {
                byte[] btResult = udp.Receive(ref iPEndPointClient);
                string result = Encoding.Default.GetString(btResult);
                if (!result.Equals(""))
                {
                    string[] results = result.Split('&');
                    txt_result.AppendText(DateTime.Now.ToString() + "\r\n" + result + "\r\n");
                    if (results.Length > 3)
                    {
                        try
                        {
                            double latitude = Convert.ToDouble(results[0].Split('=')[1]);
                            double longitude = Convert.ToDouble(results[1].Split('=')[1]);

                            LatitudelongitudeTft.Transformation(longitude, latitude);

                            int ad1 = Convert.ToInt32(results[2].Split('=')[1]);
                            int ad2 = Convert.ToInt32(results[3].Split('=')[1]);

                            int id = Convert.ToInt32(results[4].Split('=')[1]);
                            xs.Add(id);
                            y1s.Add(ad1);
                            y2s.Add(ad2);

                            Invoke(new Action(() =>
                            {
                                webBrowser1.Navigate("http://39.108.103.105:81/index.html?longitude=" + LatitudelongitudeTft.Longitude + "&latitude=" + LatitudelongitudeTft.Latitude + "");
                                chart.Series[0].Points.DataBindXY(xs, y1s);
                                chart.Series[1].Points.DataBindXY(xs, y2s);
                                //txt_result.AppendText(result + "\r\n");
                            }));
                        }
                        catch
                        {

                        }
                    }
                }

            }
        }

        private void btn_on_Click(object sender, EventArgs e)
        {
            if (udp == null)
            {
                MessageBox.Show("请先打开监听");
                return;
            }
            int con = udp.Send(openBt, closeBt.Length, iPEndPointClient);
            if (con > 0)
            {
                MessageBox.Show("成功");
            }
        }

        private void btn_off_Click(object sender, EventArgs e)
        {
            if (udp == null)
            {
                MessageBox.Show("请先打开监听");
                return;
            }

            int con = udp.Send(closeBt, closeBt.Length, iPEndPointClient);
            if (con > 0)
            {
                MessageBox.Show("成功");
            }
        }
    }
}
