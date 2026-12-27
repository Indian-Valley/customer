import LoadingScreen from '@/src/components/screen/LoadingScreen'

/** Shows until useAuthListener knows who's signed in, and opens Home or the welcome slides. */
export default function StartScreen() {
    return <LoadingScreen/>
}
