using System;
using System.Runtime.InteropServices;

// The endpoint object is short lived. A change of audio device needs no restart.
internal static class AudioLevel {
 [ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]class DeviceEnumerator{}
 [ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface IDevices {
   void EnumAudioEndpoints(int flow,int mask,out IntPtr endpoints);
   void GetDefaultAudioEndpoint(int flow,int role,out IDevice endpoint);
 }
 [ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface IDevice {void Activate(ref Guid id,int context,IntPtr parameters,[MarshalAs(UnmanagedType.IUnknown)]out object obj);}
 [ComImport,Guid("5CDF2C82-841E-4546-9722-0CF74078229A"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface IVolume {
   void RegisterControlChangeNotify(IntPtr callback);
   void UnregisterControlChangeNotify(IntPtr callback);
   void GetChannelCount(out uint count);
   void SetMasterVolumeLevel(float value,ref Guid id);
   void SetMasterVolumeLevelScalar(float value,ref Guid id);
   void GetMasterVolumeLevel(out float value);
   void GetMasterVolumeLevelScalar(out float value);
   void SetChannelVolumeLevel(uint channel,float value,ref Guid id);
   void SetChannelVolumeLevelScalar(uint channel,float value,ref Guid id);
   void GetChannelVolumeLevel(uint channel,out float value);
   void GetChannelVolumeLevelScalar(uint channel,out float value);
   void SetMute([MarshalAs(UnmanagedType.Bool)]bool value,ref Guid id);
   void GetMute([MarshalAs(UnmanagedType.Bool)]out bool value);
 }
 internal static object Read(string change,bool dry){
   IDevices devices=null;IDevice endpoint=null;object activated=null;
   try{
     devices=(IDevices)new DeviceEnumerator();devices.GetDefaultAudioEndpoint(0,1,out endpoint);
     Guid iid=typeof(IVolume).GUID;endpoint.Activate(ref iid,23,IntPtr.Zero,out activated);
     var v=(IVolume)activated;float level;bool muted;v.GetMasterVolumeLevelScalar(out level);v.GetMute(out muted);
     if(change!=null&&!dry){
       Guid context=Guid.Empty;int value;
       if(change=="mute")v.SetMute(!muted,ref context);
       else if(change=="up"||change=="down")v.SetMasterVolumeLevelScalar(Math.Max(0f,Math.Min(1f,level+(change=="up"?.05f:-.05f))),ref context);
       else if(Int32.TryParse(change,out value)&&value>=0&&value<=100)v.SetMasterVolumeLevelScalar(value/100f,ref context);
       v.GetMasterVolumeLevelScalar(out level);v.GetMute(out muted);
     }
     return new{level=(int)Math.Round(level*100),muted};
   }finally{
     if(activated!=null)Marshal.ReleaseComObject(activated);
     if(endpoint!=null)Marshal.ReleaseComObject(endpoint);
     if(devices!=null)Marshal.ReleaseComObject(devices);
   }
 }
}
