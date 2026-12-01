import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'

type Props = {}

function EntityMap({ }: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Entity Map</CardTitle>
                <CardDescription>Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugiat architecto laborum vel?</CardDescription>
                <CardAction>
                    <Button>Case Info</Button>
                </CardAction>
            </CardHeader>
            <CardContent>

            </CardContent>
        </Card>
    )
}

export default EntityMap