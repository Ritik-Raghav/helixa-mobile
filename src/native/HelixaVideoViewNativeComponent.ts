import type { CodegenTypes, HostComponent, ViewProps } from 'react-native'
import { codegenNativeComponent } from 'react-native'

export interface NativeProps extends ViewProps {
  /**
   * Which camera this view shows: the guest's own (`local`, mirrored while the front camera is in use)
   * or the practitioner's (`remote`). The picture fills the view, cropping as needed.
   */
  source?: CodegenTypes.WithDefault<'local' | 'remote', 'remote'>
}

export default codegenNativeComponent<NativeProps>('HelixaVideoView') as HostComponent<NativeProps>
