import { Card, CardBody, CardHeader, Chip } from '@heroui/react'

interface WelcomeCardProps {
  title: string
  description: string
  technologies: string[]
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({ 
  title, 
  description, 
  technologies 
}) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <h3 className="text-xl font-semibold">{title}</h3>
      </CardHeader>
      <CardBody>
        <p className="text-gray-600 dark:text-gray-300 mb-4">{description}</p>
        <div className="flex flex-wrap gap-2">
          {technologies.map((tech, index) => (
            <Chip 
              key={index} 
              size="sm" 
              variant="flat" 
              color="primary"
            >
              {tech}
            </Chip>
          ))}
        </div>
      </CardBody>
    </Card>
  )
}