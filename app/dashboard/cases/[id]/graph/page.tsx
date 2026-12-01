import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import React from 'react'

type Props = {}

function CaseGraphPage({ }: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Case Graph</CardTitle>
                <CardDescription>Lorem ipsum dolor sit amet consectetur adipisicing elit. Sed quisquam aliquid reprehenderit!</CardDescription>
                <CardAction>
                    <Button>Graph Actions</Button>
                </CardAction>
            </CardHeader>
            <CardContent>

            </CardContent>
            <CardFooter className='space-x-1'>
                <Button>Footer Action</Button>
                <Button variant="secondary">Secondary Action</Button>
            </CardFooter>
        </Card>
    )
}

export default CaseGraphPage