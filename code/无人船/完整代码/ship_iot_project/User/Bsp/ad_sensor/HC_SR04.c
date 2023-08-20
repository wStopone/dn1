#include "HC_SR04.h"
#include "main.h"
/*******************************
引脚说明：
PA2  -- TRIG(输出)
PA3  -- ECHO(输入)
*******************************/
#define Sr04_GPIO GPIOB
#define Sr04_GPIO_RCC RCC_AHB1Periph_GPIOB

volatile  double hcQ=0.000001;
volatile	double hcR=2.5;//GPS模块
volatile  double hcX, hcP,hcK;
u16 kalman_filter_SR04(double hcZ);

static void TRIG_delay_us(uint16_t i)
{
	uint16_t t;
	for (t = 0; t < i*50; t++);
}

void Sr04_Init(void)
{
	GPIO_InitTypeDef GPIO_InitStruct;
	TIM_TimeBaseInitTypeDef  	TIM_TimeBaseInitStruct;
	
	//使能GPIOA组时钟
	RCC_AHB1PeriphClockCmd(Sr04_GPIO_RCC, ENABLE);
	//1、能定时器时钟。
	RCC_APB1PeriphClockCmd(RCC_APB1Periph_TIM4, ENABLE);
	
	GPIO_InitStruct.GPIO_Pin	= GPIO_Pin_4;			//引脚2
	GPIO_InitStruct.GPIO_Mode	= GPIO_Mode_OUT;		//输出类型
	GPIO_InitStruct.GPIO_OType	= GPIO_OType_PP;		//输出推挽
	GPIO_InitStruct.GPIO_Speed	= GPIO_Speed_50MHz;		//速度
	GPIO_InitStruct.GPIO_PuPd	= GPIO_PuPd_UP;			//上拉
	GPIO_Init(Sr04_GPIO, &GPIO_InitStruct);
	
	
	GPIO_InitStruct.GPIO_Pin	= GPIO_Pin_5;				//引脚3
	GPIO_InitStruct.GPIO_Mode	= GPIO_Mode_IN;				//输入
	GPIO_InitStruct.GPIO_PuPd	= GPIO_PuPd_NOPULL;			//浮空
	GPIO_Init(Sr04_GPIO, &GPIO_InitStruct);	
	


	TIM_TimeBaseInitStruct.TIM_Period		= 50000-1; 				//重载寄存器。
	TIM_TimeBaseInitStruct.TIM_Prescaler	= 83;   				//84分频 84MHZ/84 = 1MHZ 计一个数，用1us
	TIM_TimeBaseInitStruct.TIM_CounterMode	= TIM_CounterMode_Up;	//向上计数
	TIM_TimeBaseInitStruct.TIM_ClockDivision= TIM_CKD_DIV1;			//分频因子
	//2、初始化定时器，配置ARR,PSC。
	TIM_TimeBaseInit(TIM4, &TIM_TimeBaseInitStruct);

	//5、不使能定时器。
	TIM_Cmd(TIM4, DISABLE);	

}

u16 Get_Sr04_Value(void)
{
	u16 t = 0;
	u16 distance;
	u16 count = 0;
	
	hcQ=0.10;
	hcR=0.05;//GPS模块
	
	
	//触发信号
	TRIG  = 0;
	TRIG_delay_us(5);
	TRIG  = 1;
	TRIG_delay_us(20);
	TRIG  = 0;

	//设置CNT为0
	TIM4->CNT = 0;
	
	//等待高电平到来,并做超时处理
	while(  PBin(5) == 0)
	{
		t++;
		TRIG_delay_us(10);
	
		//如果等待5ms未能等待高电平，则返回
		if(t >= 500)
			return 0;
	}

	//开启定时器
	TIM_Cmd(TIM4, ENABLE);	
	
	t = 0;
	//等待低电平到来，并做超时处理
	while(  PBin(5) == 1 )
	{
		t++;
		TRIG_delay_us(20);
	
		//如果等待24ms（24ms测量的距离为413cm了，手册中说最远为40cmm，故取此值）未能等待低电平，则返回
		if(t >= 1200)
			return 0;		
	}

	//获取定时器的CNT值
	//count = TIM_GetCounter(TIM3);
	count = TIM4->CNT;
	
	//关闭定时器
	TIM_Cmd(TIM4, DISABLE);	
	
	//通过定时器的CNT值计算出距离

	distance = count/58;
	
  distance=kalman_filter_SR04((double)distance);
	return distance;
}



u16 kalman_filter_SR04(double hcZ)
{
    double hcX_, hcP_;
    hcX_ = hcX;
    hcP_ = hcP + hcQ;
    hcK = hcP_ / (hcP_ + hcR);
    hcX = hcX_ + hcK * (hcZ - hcX_);
    hcP = (1 - hcK) * hcP_;
    return (u16)hcX;
}

