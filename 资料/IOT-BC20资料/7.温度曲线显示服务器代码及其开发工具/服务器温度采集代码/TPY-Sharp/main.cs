using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Windows.Forms;
using System.Threading;
using System.Net;
using System.Net.Sockets;
using System.Collections;
using System.IO;
using System.Text.RegularExpressions;
using ZedGraph;

namespace TPL_Sharp
{
    public partial class main : Form
    {
            /**
             *socket 服务对象
             */
            public Thread socketThread;       //声明一个线程实例
            public Socket newsock;        //声明一个Socket实例
            public Socket server;
            public Socket Client;
            public delegate void MyInvoke(string str);
            public IPEndPoint localEP;
            public int localPort;
            public EndPoint remote;
            public Hashtable _sessionTable;
            public bool m_Listening;
            public int setPort;
            public string[] temperature = new string[20];
            public int pushtop = 0;
            Random ran = new Random();
            PointPairList list = new PointPairList();
            PointPairList listptm = new PointPairList();
            EndPoint lastpoint;
            //public Hashtable _sessionTable;
            /*
             *socket 链接参数设置
             */
            //端口设置
            public main()
            {
                
                InitializeComponent();
                btn_1.Text = "灯1开";
                btn_2.Text = "灯2开";
                btn_3.Text = "灯3开";
                btn_4.Text = "灯4开";
                btn_5.Text = "灯5开";
                btn_6.Text = "灯6开";
                //加载托盘事件
                Initnotify();
                if(Properties.Settings.Default.Port==""){
                    setPort = 0;
                }else{
                    setPort = int.Parse(Properties.Settings.Default.Port);
                }
                zedset();
            }
            //加载托盘事件函数
            private void Initnotify()
            {
                //添加托盘监听
                notify.Click += new System.EventHandler(this.notify_click);
                //添加窗体变化监听
                this.SizeChanged += new System.EventHandler(this.main_SizeChanged);
                //启动按钮可用，停止按钮不可用
                ServerStart.Enabled = true;
                ServerStop.Enabled = false;
            }
            //加载托盘事件响应函数
            public void notify_click(object sender, System.EventArgs e)
            {
                this.Visible = true;
                this.WindowState = FormWindowState.Normal;
            }
            //加载窗体变化响应事件
            private void main_SizeChanged(object sender, EventArgs e)
            {
                if (this.WindowState == FormWindowState.Minimized)
                {
                    this.Hide();
                }
            }
            //用来往richtextbox框中显示消息
            public void showClientMsg(string msg)
            {
                string[] str = msg.Split(',');
                //在线程里以安全方式调用控件
                if (detail.InvokeRequired)
                {
                    MyInvoke _myinvoke = new MyInvoke(showClientMsg);
                    detail.Invoke(_myinvoke, new object[] { msg });
                }
                else
                {
                    detail.AppendText(msg);
                }
            }
            public void zedset() {                
                LineItem myCurve;
                this.zedGraphControl1.GraphPane.Title.Text = "创思通信温度传感器";
                this.zedGraphControl1.GraphPane.XAxis.Title.Text = "时间";
                this.zedGraphControl1.GraphPane.YAxis.Title.Text = "温度";
                this.zedGraphControl1.GraphPane.XAxis.Type = ZedGraph.AxisType.DateAsOrdinal;
                myCurve = zedGraphControl1.GraphPane.AddCurve("温度",list, Color.DarkGreen, SymbolType.None);
            }
            //监听函数
            public void Listen()
            {   //设置端口
                //初始化SOCKET实例
                newsock = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);
                //允许SOCKET被绑定在已使用的地址上。
                newsock.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, true);
                //初始化终结点实例
                localEP = new IPEndPoint(IPAddress.Any,setPort);
                try
                {
                    _sessionTable = new Hashtable(53);
                    //绑定
                    newsock.Bind(localEP);
                    //监听
                    newsock.Listen(10);
                    //开始接受连接，异步。
                    newsock.BeginAccept(new AsyncCallback(OnConnectRequest), newsock);
                }
                catch (Exception ex)
                {
                    showClientMsg(ex.Message);
                }
            }
            //当有客户端连接时的处理
            public void OnConnectRequest(IAsyncResult ar)
            {
                //初始化一个SOCKET，用于其它客户端的连接
                server = (Socket)ar.AsyncState;
                Client = server.EndAccept(ar);
                //将要发送给连接上来的客户端的提示字符串
                string strDateLine = "ok,sir,we are online,battle control on line";
                DateTimeOffset now = DateTimeOffset.Now;
                Byte[] byteDateLine = System.Text.Encoding.UTF8.GetBytes(strDateLine);
                //将提示信息发送给客户端,并在服务端显示连接信息。
                remote = Client.RemoteEndPoint;
                showClientMsg(Client.RemoteEndPoint.ToString() + "连接成功。" + now.ToString("G") + "\r\n");
                //Client.Send(byteDateLine, byteDateLine.Length, 0);
                //把连接成功的客户端的SOCKET实例放入哈希表
                try
                {
                    this.lastpoint = Client.RemoteEndPoint;
                    //_sessionTable.Add(Client.RemoteEndPoint, null);
                    //this.lastip = Client.RemoteEndPoint;
                }
                catch
                {

                }

                //等待新的客户端连接
                server.BeginAccept(new AsyncCallback(OnConnectRequest), server);

                while (true)
                {
                    try
                    {

                        int recv = Client.Receive(byteDateLine);
                        string stringdata = Encoding.UTF8.GetString(byteDateLine, 0, recv);
                        string ip = Client.RemoteEndPoint.ToString();
                        //获取客户端的IP和端口
                        //显示客户端发送过来的信息
                        showClientMsg(ip + "  " + now.ToString("G") + "   " + stringdata + "\r\n");
                        if (stringdata.IndexOf("temperature:") != -1 && stringdata.IndexOf("#") != -1)
                        {

                            array_push(stringdata.Substring(stringdata.IndexOf("temperature:")+12,4), temperature);
                            showlist(stringdata.Substring(stringdata.IndexOf("temperature:") + 12, 4));
                        }
                    }
                    catch
                    {
                        _sessionTable.Remove(Client.RemoteEndPoint);
                        break;
                    }

                }

            }
            //关闭窗口时提示
            private void main_FormClosing(object sender, FormClosingEventArgs e)
            {
                if (MessageBox.Show(this, "确定退出？选择是退出，选择否最小化到托盘", "提示 ", MessageBoxButtons.YesNo) == DialogResult.Yes)
                {
                    if (socketThread != null)
                    {
                        //窗口关闭时中止线程。
                        socketThread.Abort();
                    }
                }
                else
                {
                    this.Visible = false;
                    this.WindowState = FormWindowState.Normal;
                    e.Cancel = true;
                }
            }

            private void ServerStart_Click_1(object sender, EventArgs e)
            {
                Properties.Settings.Default.Port = this.Port.Text.ToString();
                Properties.Settings.Default.Save();
                setPort = int.Parse(Properties.Settings.Default.Port);
                
                ThreadStart socketThreadDelegate = new ThreadStart(Listen);
                //实例化新线程
                socketThread = new Thread(socketThreadDelegate);
                socketThread.Start();
                detail.Text = "服务已启动，等待客户端连接";
                //statuBar.Text = "服务已启动";
                ServerStart.Enabled = false;
                ServerStop.Enabled = true;
            }

            private void ServerStop_Click_1(object sender, EventArgs e)
            {
                //停止服务（绑定的套接字没有关闭,因此客户端还是可以连接上来）
                socketThread.Interrupt();
                socketThread.Abort();
                detail.Text = "服务已停止，客户端连接已断开";

                //statuBar.Text = "服务已停止";
                ServerStart.Enabled = true;
                ServerStop.Enabled = false;
            }
            public void array_push(string pushin,string[] pushlist) {
                if (pushtop < temperature.Length)
                {
                    temperature[pushtop] = pushin;
                    pushtop++;
                }
                else {
                    temperature = unshift(temperature);
                    temperature[temperature.Length-1] = pushin;
                }

            }


            public void showlist(string str) {
                //if (mylist.InvokeRequired)
                //{
                    MyInvoke _mylist = new MyInvoke(showlist);
                    //mylist.Invoke(_mylist, new object[] { str+"\r\n" });  
                //}
               // else
               // {
                 //   mylist.AppendText(str+"\r\n");
               // }
            }
            public string[] unshift(string[] arr) {
                string[] temp = new string[arr.Length];
                for (int i = arr.Length - 1; i >0; i--) {
                    temp[i - 1] = arr[i];
                }
                return temp;
            }
            private void test_Click(object sender, EventArgs e)
            {
                //array_push(myin.Text.ToString(), temperature);
            }

            private void testtest_Click(object sender, EventArgs e)
            {
               
            }

            private void timer1_Tick(object sender, EventArgs e)
            {
                zedGraphControl1.GraphPane.XAxis.Scale.MaxAuto = true;
                double x = (double)new XDate(DateTime.Now);
                zedGraphControl1.GraphPane.XAxis.Type = AxisType.DateAsOrdinal;
                zedGraphControl1.GraphPane.XAxis.Scale.Format = "HH:mm:ss";
                double tpm = 10;
                double y = 0;
                int b = 0;
                if (pushtop != 0) {
                    b = pushtop - 1;
                }
                if (temperature[b] == null)
                {
                    y = 0;
                }
                else
                {
                    y = double.Parse(temperature[b]);
                }
                list.Add(x, y);
                listptm.Add(x, tpm);
                this.zedGraphControl1.AxisChange();
                this.zedGraphControl1.Refresh();
                if (list.Count >= 100)
                {
                    list.RemoveAt(0);
                }

                if (listptm.Count >= 100)
                {
                    listptm.RemoveAt(0);
                }
            }

            private void btn_1_Click(object sender, EventArgs e)
            {
                if (btn_1.Text == "灯1开")
                {
                    btn_1.Text = "灯1关";
                    string strDataLine = "csled01";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
                else {
                    btn_1.Text = "灯1开";
                    string strDataLine = "csled00";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);

                }
            }

            private void btn_2_Click(object sender, EventArgs e)
            {
                if (btn_2.Text == "灯2开")
                {
                    btn_2.Text = "灯2关";
                    string strDataLine = "csled11";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
                else
                {
                    btn_2.Text = "灯2开";
                    string strDataLine = "csled10";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
            }

            private void btn_3_Click(object sender, EventArgs e)
            {
                if (btn_3.Text == "灯3开")
                {
                    btn_3.Text = "灯3关";
                    string strDataLine = "csled21";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
                else
                {
                    btn_3.Text = "灯3开";
                    string strDataLine = "csled20";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
            }

            private void btn_4_Click(object sender, EventArgs e)
            {
                if (btn_4.Text == "灯4开")
                {
                    btn_4.Text = "灯4关";
                    string strDataLine = "csled31";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);

                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
                else
                {
                    btn_4.Text = "灯4开";
                    string strDataLine = "csled30";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);

                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);

                }
            }

            private void btn_5_Click(object sender, EventArgs e)
            {
                if (btn_5.Text == "灯5开")
                {
                    btn_5.Text = "灯5关";
                    string strDataLine = "csled41";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);

                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
                else
                {
                    btn_5.Text = "灯5开";
                    string strDataLine = "csled40";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);

                }
            }

            private void btn_6_Click(object sender, EventArgs e)
            {
                if (btn_6.Text == "灯6开")
                {
                    btn_6.Text = "灯6关";
                    string strDataLine = "csled51";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
                else
                {
                    btn_6.Text = "灯6开";
                    string strDataLine = "csled50";
                    Byte[] sendData = Encoding.UTF8.GetBytes(strDataLine);
                    EndPoint temp = (EndPoint)this.lastpoint;
                    Client.SendTo(sendData, temp);
                }
            }      
        }
    }