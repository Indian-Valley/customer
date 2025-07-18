import React, {useEffect} from 'react'

import {View, Image, ActivityIndicator} from 'react-native';

import { StatusBar } from "expo-status-bar";
import {useTheme} from "@react-navigation/native";


export default function StartScreen() {

    const {dark} = useTheme()

    return (
      <View className="flex-1 justify-center items-center">
        <StatusBar style="auto"/>

          <View className="w-3/4 m-auto">
              <Image source={ dark?require('@/assets/images/logos/logo-wide-dark.png'):require('@/assets/images/logos/logo-wide.png')} resizeMode='contain' />
          </View>
        <ActivityIndicator className='m-4'
                         size='large'/>

      </View>
  )
}