#ifndef __fire_phoenix_esc_H
#define	__fire_phoenix_esc_H


#include "stm32f4xx.h"
#define PWM1_JS_ON 		GPIO_ResetBits(GPIOA , GPIO_Pin_4)
#define PWM1_MCU_ON 		GPIO_SetBits(GPIOA , GPIO_Pin_4)

#define PWM2_JS_ON 		GPIO_ResetBits(GPIOA , GPIO_Pin_5)
#define PWM2_MCU_ON 		GPIO_SetBits(GPIOA , GPIO_Pin_5)

#define SJ1_L		GPIO_ResetBits(GPIOA , GPIO_Pin_1)
#define SJ1_H 		GPIO_SetBits(GPIOA , GPIO_Pin_1)

#define SJ2_L 		GPIO_ResetBits(GPIOA , GPIO_Pin_7)
#define SJ2_H 		GPIO_SetBits(GPIOA , GPIO_Pin_7)


void fire_phonenix_esc_init(void);
void set_left_motor_speed(int8_t speed);
void set_right_motor_speed(int8_t speed);
void set_left_speed(int speed);
void set_right_speed(int speed);
void switch_ctrl_init(void);
void sh_ctrl_init(void);
void sh_ctrl_up(void);
void sh_ctrl_down(void);
void sh_ctrl_OFF(void);
#endif
